package com.papeleria.autenticacion.infrastructure.config;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AppEnvConfig {

    @Bean
    public Dotenv dotenv() {
        // 🔹 Carga las variables del archivo .env automáticamente
        return Dotenv.configure()
                .ignoreIfMissing()
                .load();
    }
}
