package com.papeleria.autenticacion.infrastructure.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Base64;
import java.util.Date;
import java.nio.charset.StandardCharsets;

/**
 * 🔐 Utilidad para generar y validar tokens JWT.
 * Usa la misma clave Base64 (SUPABASE_JWT_SECRET) que Supabase.
 */
@Component
public class JwtUtils {

    @Value("${SUPABASE_JWT_SECRET}")
    private String jwtSecret;

    @Value("${jwt.expiration:3600000}") // 1 hora por defecto
    private long jwtExpirationMs;

    /**
     * ✅ Obtiene la clave de firma compatible con Base64 (Supabase/Fernet).
     */
    private Key getSigningKey() {
        try {
            byte[] decodedKey = Base64.getDecoder().decode(jwtSecret);
            return Keys.hmacShaKeyFor(decodedKey);
        } catch (IllegalArgumentException e) {
            System.out.println("⚠️ [Auth] SUPABASE_JWT_SECRET no es Base64 válido, usando UTF-8 bytes.");
            return Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
        }
    }

    /**
     * ✅ Genera un token JWT firmado (solo para autenticación interna).
     */
    public String generateJwtToken(String email) {
        return Jwts.builder()
                .setSubject(email)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + jwtExpirationMs))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    /**
     * ✅ Valida la firma y estructura del token.
     */
    public boolean validateJwtToken(String token) {
        try {
            Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            System.out.println("❌ [Auth] Token inválido: " + e.getMessage());
            return false;
        }
    }

    /**
     * ✅ Obtiene el “subject” (email o user id) del token.
     */
    public String getEmailFromJwtToken(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getSubject();
    }
}
