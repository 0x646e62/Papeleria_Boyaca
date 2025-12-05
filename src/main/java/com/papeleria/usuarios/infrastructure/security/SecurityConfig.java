package com.papeleria.usuarios.infrastructure.security;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;

/**
 * Configuración de seguridad para el servicio de usuarios.
 * Acepta tanto tokens JWT de Supabase como el INTERNAL_TOKEN para comunicación
 * entre microservicios.
 */
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtTokenValidator jwtTokenValidator;

    @Value("${internal.token}")
    private String internalToken;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**",
                                "/actuator/health")
                        .permitAll()
                        .requestMatchers("/api/usuarios/email/**").hasAuthority("ROLE_INTERNAL_SERVICE")
                        .requestMatchers(HttpMethod.POST, "/api/usuarios").permitAll() // registro abierto
                        .requestMatchers(HttpMethod.GET, "/api/usuarios").hasAuthority("ROLE_ADMIN") // listar todos
                        .requestMatchers(HttpMethod.GET, "/api/usuarios/*")
                        .hasAnyAuthority("ROLE_CLIENTE", "ROLE_ADMIN") // ver perfil
                        .requestMatchers(HttpMethod.PUT, "/api/usuarios/*")
                        .hasAnyAuthority("ROLE_CLIENTE", "ROLE_ADMIN") // editar perfil
                        .requestMatchers(HttpMethod.DELETE, "/api/usuarios/*").hasAuthority("ROLE_ADMIN") // borrar
                        .anyRequest().authenticated())

                .addFilterBefore(new CombinedAuthenticationFilter(jwtTokenValidator, internalToken),
                        UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /**
     * Filtro que maneja tanto autenticación JWT como INTERNAL_TOKEN
     */
    static class CombinedAuthenticationFilter extends OncePerRequestFilter {

        private static final String AUTHORIZATION_HEADER = "Authorization";
        private static final String BEARER_PREFIX = "Bearer ";

        private final JwtTokenValidator jwtTokenValidator;
        private final String expectedInternalToken;

        public CombinedAuthenticationFilter(JwtTokenValidator jwtTokenValidator, String expectedInternalToken) {
            this.jwtTokenValidator = jwtTokenValidator;
            this.expectedInternalToken = expectedInternalToken;
        }

        @Override
        protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
                throws ServletException, IOException {

            // Permitir endpoints públicos sin validar token
            String path = request.getRequestURI();
            if (path.startsWith("/actuator/health") ||
                    path.startsWith("/swagger-ui") ||
                    path.startsWith("/v3/api-docs")) {
                chain.doFilter(request, response);
                return;
            }

            try {
                String authHeader = request.getHeader(AUTHORIZATION_HEADER);

                if (authHeader != null && authHeader.startsWith(BEARER_PREFIX)) {
                    String token = authHeader.substring(BEARER_PREFIX.length());

                    // Verificar si es el INTERNAL_TOKEN (comparación exacta)
                    if (token.equals(expectedInternalToken)) {
                        System.out.println("✅ INTERNAL_TOKEN válido - acceso de microservicio");

                        // Crear autenticación para microservicio interno
                        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                                "internal-service",
                                null,
                                List.of(new SimpleGrantedAuthority("ROLE_INTERNAL_SERVICE")));

                        authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                        SecurityContextHolder.getContext().setAuthentication(authentication);

                        chain.doFilter(request, response);
                        return;
                    }

                    // Si no es INTERNAL_TOKEN, intentar validar como JWT de Supabase
                    if (jwtTokenValidator.validateToken(token)) {
                        String userId = jwtTokenValidator.getUserIdFromToken(token);
                        String email = jwtTokenValidator.getEmailFromToken(token);
                        String rol = jwtTokenValidator.getRoleFromToken(token);

                        // Crear autenticación con el rol del token
                        String authority = rol != null ? "ROLE_" + rol : "ROLE_USER";
                        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                                userId,
                                null,
                                List.of(new SimpleGrantedAuthority(authority)));

                        authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                        SecurityContextHolder.getContext().setAuthentication(authentication);

                        System.out
                                .println("✅ Usuario autenticado via JWT: " + email + " (" + userId + ") - Rol: " + rol);

                        chain.doFilter(request, response);
                        return;
                    }
                }

                // Si llegamos aquí, no hay token válido
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.getWriter().write("Forbidden - invalid or missing authentication token");

            } catch (Exception e) {
                System.err.println("⚠️ Error en filtro de autenticación: " + e.getMessage());
                response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                response.getWriter().write("Forbidden - authentication error: " + e.getMessage());
            }
        }
    }
}
