package com.papeleria.usuarios.infrastructure.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import com.papeleria.usuarios.infrastructure.config.JwtConfig;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Date;

@Component
public class JwtTokenValidator {

    private static final Logger logger = LoggerFactory.getLogger(JwtTokenValidator.class);

    private final SecretKey supabaseKey;
    private final SecretKey backendKey; // ✅ clave del backend de autenticacion

    public JwtTokenValidator(JwtConfig jwtConfig) {
        // Clave Supabase
        SecretKey key;
        try {
            byte[] decoded = Base64.getDecoder().decode(jwtConfig.getJwtSecret().trim());
            key = Keys.hmacShaKeyFor(decoded);
        } catch (IllegalArgumentException e) {
            key = Keys.hmacShaKeyFor(jwtConfig.getJwtSecret().getBytes(StandardCharsets.UTF_8));
        }
        this.supabaseKey = key;

        // ✅ Clave JWT interna
        SecretKey bKey = null;
        if (jwtConfig.getJwtBackendSecret() != null) {
            try {
                byte[] decoded = Base64.getDecoder().decode(jwtConfig.getJwtBackendSecret().trim());
                bKey = Keys.hmacShaKeyFor(decoded);
            } catch (IllegalArgumentException e) {
                bKey = Keys.hmacShaKeyFor(jwtConfig.getJwtBackendSecret().getBytes(StandardCharsets.UTF_8));
            }
        }
        this.backendKey = bKey;
    }

    // ✅ Intenta validar con ambas claves
    private Claims parseClaims(String token) {
        // Primero intenta con clave Supabase
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(supabaseKey)
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
        } catch (Exception ignored) {
        }

        // Luego intenta con clave del backend
        if (backendKey != null) {
            try {
                return Jwts.parserBuilder()
                        .setSigningKey(backendKey)
                        .build()
                        .parseClaimsJws(token)
                        .getBody();
            } catch (Exception ignored) {
            }
        }

        return null;
    }

    public boolean validateToken(String token) {
        Claims claims = parseClaims(token);
        if (claims == null) {
            logger.error("❌ Token inválido con ambas claves");
            return false;
        }
        Date expiration = claims.getExpiration();
        if (expiration != null && expiration.before(new Date())) {
            logger.warn("🔴 Token expirado");
            return false;
        }
        logger.debug("✅ Token válido para: {}", claims.getSubject());
        return true;
    }

    public String getUserIdFromToken(String token) {
        Claims claims = parseClaims(token);
        return claims != null ? claims.getSubject() : null;
    }

    public String getEmailFromToken(String token) {
        Claims claims = parseClaims(token);
        return claims != null ? claims.get("email", String.class) : null;
    }

    public String getRoleFromToken(String token) {
        Claims claims = parseClaims(token);
        return claims != null ? claims.get("rol", String.class) : null;
    }

    public Long getIdUsuarioClaimFromToken(String token) {
        Claims claims = parseClaims(token);
        if (claims == null)
            return null;
        Integer idUsuario = claims.get("idUsuario", Integer.class);
        return idUsuario != null ? idUsuario.longValue() : null;
    }
}