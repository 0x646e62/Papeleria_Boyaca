package com.papeleria.roles.infrastructure.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * 🔒 Seguridad interna para comunicación entre microservicios.
 * Solo acepta solicitudes con el token definido en INTERNAL_TOKEN (.env).
 */
@Configuration
public class SecurityConfig {

    @Value("${INTERNAL_TOKEN:papeleria-internal-token-12345}")
    private String internalToken;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .addFilterBefore(new InternalTokenFilter(internalToken),
                    org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter.class)
            .authorizeHttpRequests(auth -> auth.anyRequest().authenticated());
        return http.build();
    }

    static class InternalTokenFilter extends OncePerRequestFilter {
        private final String expectedToken;

        public InternalTokenFilter(String expectedToken) {
            this.expectedToken = expectedToken;
        }

        @Override
        protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
                throws ServletException, IOException {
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
