package pedidos.infrastructure.config;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.filter.OncePerRequestFilter;
import pedidos.infrastructure.security.JwtAuthenticationFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;

/**
 * Configuración de seguridad para el microservicio de Pedidos.
 * Acepta tanto tokens JWT como INTERNAL_TOKEN para comunicación entre servicios.
 */
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {
    
    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    
    @Value("${internal.token}")
    private String internalToken;
    
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            // Deshabilitar CSRF ya que usamos JWT (stateless)
            .csrf(AbstractHttpConfigurer::disable)
            
            // Política de sesión: sin estado (stateless)
            .sessionManagement(session -> 
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            
            // Configuración de autorización
            .authorizeHttpRequests(auth -> auth
                // Permitir acceso público a Swagger/OpenAPI
                .requestMatchers(
                    "/swagger-ui/**",
                    "/v3/api-docs/**",
                    "/swagger-ui.html"
                ).permitAll()
                
                // Permitir acceso a actuator/health para health checks
                .requestMatchers("/actuator/health").permitAll()
                
                // Todos los demás endpoints requieren autenticación
                .anyRequest().authenticated()
            )
            
            // Añadir filtro combinado (JWT + INTERNAL_TOKEN) antes del filtro de autenticación estándar
            .addFilterBefore(new CombinedAuthenticationFilter(internalToken, jwtAuthenticationFilter), 
                UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }

    /**
     * Filtro que acepta tanto tokens JWT como INTERNAL_TOKEN para autenticación.
     * Permite comunicación segura entre microservicios usando X-Internal-Token header.
     */
    @RequiredArgsConstructor
    private static class CombinedAuthenticationFilter extends OncePerRequestFilter {
        private final String internalToken;
        private final JwtAuthenticationFilter jwtAuthenticationFilter;

        @Override
        protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
                throws ServletException, IOException {
            
            // Verificar si hay un token interno en el header X-Internal-Token
            String internalTokenHeader = request.getHeader("X-Internal-Token");
            
            if (internalTokenHeader != null && internalTokenHeader.equals(internalToken)) {
                // Token interno válido - autenticar con rol ROLE_INTERNAL_SERVICE
                var authentication = new UsernamePasswordAuthenticationToken(
                    "internal-service", 
                    null,
                    List.of(new SimpleGrantedAuthority("ROLE_INTERNAL_SERVICE"))
                );
                SecurityContextHolder.getContext().setAuthentication(authentication);
                filterChain.doFilter(request, response);
                return;
            }
            
            // Si no hay token interno, delegar al filtro JWT pasándole request, response y filterChain
            jwtAuthenticationFilter.doFilter(request, response, filterChain);
        }
    }
}
