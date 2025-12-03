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

/**
 * Validador de tokens JWT emitidos por Supabase Auth.
 * Valida la firma, expiración y estructura del token.
 */
@Component
public class JwtTokenValidator {

    private static final Logger logger = LoggerFactory.getLogger(JwtTokenValidator.class);

    private final SecretKey signingKey;

    public JwtTokenValidator(JwtConfig jwtConfig) {
        // Supabase usa el JWT_SECRET en Base64
        SecretKey key;
        try {
            String cleanSecret = jwtConfig.getJwtSecret().trim();
            byte[] decodedKey = Base64.getDecoder().decode(cleanSecret);
            key = Keys.hmacShaKeyFor(decodedKey);
        } catch (IllegalArgumentException e) {
            // Fallback a UTF-8 si no es Base64
            key = Keys.hmacShaKeyFor(
                jwtConfig.getJwtSecret().getBytes(StandardCharsets.UTF_8)
            );
        }
        this.signingKey = key;
    }
    
    /**
     * Valida un token JWT y retorna true si es válido.
     */
    public boolean validateToken(String token) {
        try {
            Claims claims = Jwts.parserBuilder()
                .setSigningKey(signingKey)
                .build()
                .parseClaimsJws(token)
                .getBody();
            
            // Verificar que no haya expirado
            Date expiration = claims.getExpiration();
            if (expiration != null && expiration.before(new Date())) {
                logger.warn("🔴 Token expirado");
                return false;
            }
            
            logger.debug("✅ Token válido para usuario: {}", claims.getSubject());
            return true;
            
        } catch (Exception e) {
            logger.error("❌ Error validando token: {}", e.getMessage());
            return false;
        }
    }
    
    /**
     * Extrae el subject (user ID) del token.
     */
    public String getUserIdFromToken(String token) {
        try {
            Claims claims = Jwts.parserBuilder()
                .setSigningKey(signingKey)
                .build()
                .parseClaimsJws(token)
                .getBody();
            
            return claims.getSubject();
            
        } catch (Exception e) {
            logger.error("❌ Error extrayendo userId del token: {}", e.getMessage());
            return null;
        }
    }
    
    /**
     * Extrae el email del token.
     */
    public String getEmailFromToken(String token) {
        try {
            Claims claims = Jwts.parserBuilder()
                .setSigningKey(signingKey)
                .build()
                .parseClaimsJws(token)
                .getBody();

            return claims.get("email", String.class);

        } catch (Exception e) {
            logger.error("❌ Error extrayendo email del token: {}", e.getMessage());
            return null;
        }
    }

    /**
     * Extrae el rol del token.
     */
    public String getRoleFromToken(String token) {
        try {
            Claims claims = Jwts.parserBuilder()
                .setSigningKey(signingKey)
                .build()
                .parseClaimsJws(token)
                .getBody();

            return claims.get("rol", String.class);

        } catch (Exception e) {
            logger.error("❌ Error extrayendo rol del token: {}", e.getMessage());
            return null;
        }
    }

    /**
     * Extrae el claim idUsuario del token JWT.
     */
    public Long getIdUsuarioClaimFromToken(String token) {
        try {
            Claims claims = Jwts.parserBuilder()
                .setSigningKey(signingKey)
                .build()
                .parseClaimsJws(token)
                .getBody();

            Integer idUsuario = claims.get("idUsuario", Integer.class);
            return idUsuario != null ? idUsuario.longValue() : null;

        } catch (Exception e) {
            logger.error("❌ Error extrayendo idUsuario del token: {}", e.getMessage());
            return null;
        }
    }
}
