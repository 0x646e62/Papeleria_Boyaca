package com.papeleria.autenticacion.infrastructure.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    // 🔐 1️⃣ Bean para cifrar contraseñas (ya lo tenías)
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // 🌐 2️⃣ Configuración de seguridad HTTP
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            // Desactiva CSRF (necesario para probar desde Postman o front-end no autenticado)
            .csrf(csrf -> csrf.disable())

            // Permite acceso libre a los endpoints de autenticación y Swagger
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()     // ✅ login y register son públicos
                .requestMatchers("/swagger-ui/**").permitAll()   // ✅ Swagger UI
                .requestMatchers("/swagger-ui.html").permitAll() // ✅ Swagger HTML
                .requestMatchers("/v3/api-docs/**").permitAll()  // ✅ OpenAPI docs
                .requestMatchers("/actuator/**").permitAll()     // ✅ Health checks
                .anyRequest().authenticated()                    // 🔒 el resto requiere token
            )

            // Desactiva login básico y formularios HTML
            .httpBasic(basic -> basic.disable())
            .formLogin(form -> form.disable());

        return http.build();
    }
}
