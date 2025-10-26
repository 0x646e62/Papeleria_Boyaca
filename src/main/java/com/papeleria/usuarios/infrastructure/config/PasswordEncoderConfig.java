package com.papeleria.usuarios.infrastructure.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Configuración de cifrado para contraseñas de usuarios.
 * Este bean se inyecta en los casos de uso sin incluir reglas de seguridad HTTP.
 */
@Configuration
public class PasswordEncoderConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        // BCrypt genera un salt único en cada hash => mayor seguridad
        return new BCryptPasswordEncoder();
    }
}
