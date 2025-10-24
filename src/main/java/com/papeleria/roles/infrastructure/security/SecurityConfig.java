package com.papeleria.roles.infrastructure.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())          // Desactiva CSRF (solo para desarrollo / Postman)
            .authorizeHttpRequests(auth -> auth
                .anyRequest().permitAll()          // Permite acceso a todos los endpoints temporalmente
            );
        return http.build();
    }
}
