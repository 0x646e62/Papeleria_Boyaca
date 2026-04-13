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
    private final SecretKey backendKey;

    public JwtTokenValidator(JwtConfig jwtConfig) {
        // Clave Supabase
        SecretKey sKey;
        try {
            byte[] decoded = Base64.getDecoder().decode(jwtConfig.getJwtSecret().trim());
            sKey = Keys.hmacShaKeyFor(decoded);
        } catch (IllegalArgumentException e) {
            sKey = Keys.hmacShaKeyFor(jwtConfig.getJwtSecret().getBytes(StandardCharsets.UTF_8));
        }
        this.supabaseKey = sKey;

        // Clave JWT interna del backend
        SecretKey bKey = null;
        if (jwtConfig.getJwtBackendSecret() != null && !jwtConfig.getJwtBackendSecret().isBlank()) {
            try {
                byte[] decoded = Base64.getDecoder().decode(jwtConfig.getJwtBackendSecret().trim());
                bKey = Keys.hmacShaKeyFor(decoded);
            } catch (IllegalArgumentException e) {
                bKey = Keys.hmacShaKeyFor(jwtConfig.getJwtBackendSecret().getBytes(StandardCharsets.UTF_8));
            }
        }
        this.backendKey = bKey;
    }

    /**
     * ✅ Intenta PRIMERO con la clave del backend (tiene claim "rol" correcto: ADMIN/CLIENTE).
     * Fallback a Supabase (no tiene claim "rol", solo "role": "authenticated").
     */
    private Claims parseClaims(String token) {
        // 1️⃣ Backend primero — tiene "rol": "ADMIN" o "CLIENTE"
        if (backendKey != null) {
            try {
                Claims claims = Jwts.parserBuilder()
                        .setSigningKey(backendKey)
                        .build()
                        .parseClaimsJws(token)
                        .getBody();
                logger.debug("🔑 Token validado con clave BACKEND");
                return claims;
            } catch (Exception ignored) {
                logger.debug("🔄 Token no es del backend, intentando con Supabase...");
            }
        }

        // 2️⃣ Fallback Supabase — no tiene claim "rol"
        try {
            Claims claims = Jwts.parserBuilder()
                    .setSigningKey(supabaseKey)
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
            logger.debug("🔑 Token validado con clave SUPABASE");
            return claims;
        } catch (Exception ignored) {
            logger.debug("❌ Token inválido con ambas claves");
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
        if (claims == null) return null;

        // Token del backend usa "rol"
        String rol = claims.get("rol", String.class);
        if (rol != null) return rol.toUpperCase();

        // Token de Supabase usa "role" (ej: "authenticated") — no es útil como rol de negocio
        return null;
    }

    public Long getIdUsuarioClaimFromToken(String token) {
        Claims claims = parseClaims(token);
        if (claims == null) return null;
        Integer idUsuario = claims.get("idUsuario", Integer.class);
        return idUsuario != null ? idUsuario.longValue() : null;
    }
}