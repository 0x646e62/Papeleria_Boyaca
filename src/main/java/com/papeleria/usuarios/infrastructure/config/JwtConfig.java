package com.papeleria.usuarios.infrastructure.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

@Configuration
public class JwtConfig {

    @Value("${supabase.jwt-secret}")
    private String jwtSecret;

    @Value("${supabase.url}")
    private String supabaseUrl;

    @Value("${internal.token}")
    private String internalToken;

    // ✅ Clave JWT del backend de autenticacion
    @Value("${jwt.secret:#{null}}")
    private String jwtBackendSecret;

    public String getJwtSecret() { return jwtSecret; }
    public String getSupabaseUrl() { return supabaseUrl; }
    public String getInternalToken() { return internalToken; }
    public String getJwtBackendSecret() { return jwtBackendSecret; }
}