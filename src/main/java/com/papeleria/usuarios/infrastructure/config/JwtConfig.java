package com.papeleria.usuarios.infrastructure.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

/**
 * Configuración de JWT para validación de tokens de Supabase Auth.
 * Lee las variables de entorno necesarias para validar tokens JWT.
 */
@Configuration
public class JwtConfig {
    
    @Value("${supabase.jwt-secret}")
    private String jwtSecret;
    
    @Value("${supabase.url}")
    private String supabaseUrl;
    
    public String getJwtSecret() {
        return jwtSecret;
    }
    
    public String getSupabaseUrl() {
        return supabaseUrl;
    }
}
