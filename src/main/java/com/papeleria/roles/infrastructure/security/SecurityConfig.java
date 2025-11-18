package com.papeleria.roles.infrastructure.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

/**
 * 🔒 Seguridad interna para comunicación entre microservicios.
 * Este servicio solo acepta peticiones que incluyan el INTERNAL_TOKEN correcto.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Value("${internal.api.token:}")
    private String internalToken;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    "/swagger-ui/**",
                    "/swagger-ui.html",
                    "/v3/api-docs/**",
                    "/actuator/health"
                ).permitAll()
                .anyRequest().authenticated()
            )
            .addFilterBefore(new InternalTokenFilter(internalToken),
                    org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /**
     * 🔑 Filtro personalizado que valida el token interno.
     */
    static class InternalTokenFilter extends OncePerRequestFilter {
        private final String expectedToken;

        public InternalTokenFilter(String expectedToken) {
            this.expectedToken = expectedToken;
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

            // Validar token para el resto de endpoints
            String header = request.getHeader("Authorization");
            if (header == null || !header.equals("Bearer " + expectedToken)) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                response.getWriter().write("Unauthorized - invalid or missing INTERNAL_TOKEN");
                return;
            }
            chain.doFilter(request, response);
        }
    }
}
