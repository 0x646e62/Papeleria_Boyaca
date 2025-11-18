package com.papeleria.autenticacion.infrastructure.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Base64;
import java.util.Date;
import java.util.Map;
import java.nio.charset.StandardCharsets;

/**
 * 🔐 Utilidad central para generar y validar tokens JWT.
 * Compatible con Supabase (usa SUPABASE_JWT_SECRET en Base64).
 */
@Component
public class JwtUtils {

    // 🔑 Clave secreta Base64 (obtenida del entorno o configuración)
    @Value("${SUPABASE_JWT_SECRET}")
    private String jwtSecret;

    // ⏱️ Tiempo de expiración en milisegundos (por defecto 1h)
    @Value("${jwt.expiration:3600000}")
    private long jwtExpirationMs;

    /**
     * 🧠 Obtiene la clave HMAC-SHA válida.
     * Intenta decodificar Base64 (Supabase) y si falla, usa UTF-8 bytes locales.
     */
    private Key getSigningKey() {
        try {
            // ✨ Limpiar posibles espacios o saltos de línea
            String cleanSecret = jwtSecret.trim();

            // 🧩 Intentar decodificar Base64 estrictamente
            byte[] decodedKey = Base64.getDecoder().decode(cleanSecret);
            System.out.println("🔐 [Auth] Clave Base64 válida (" + decodedKey.length + " bytes)");
            return Keys.hmacShaKeyFor(decodedKey);

        } catch (IllegalArgumentException e) {
            // 🚨 Si falla, usar UTF-8 como fallback (solo para entornos locales)
            System.out.println("⚠️ [Auth] Clave SUPABASE_JWT_SECRET no era Base64. Usando UTF-8 (" + jwtSecret.length()
                    + " chars)");
            return Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
        }
    }

    /**
     * ✅ Genera un token JWT firmado con HS256, incluyendo claims personalizados.
     * 
     * @param email  Email del usuario
     * @param claims Extra información (por ejemplo rol, nombre)
     */
    public String generateJwtToken(String email, Map<String, Object> claims) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpirationMs);

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(email)
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    /**
     * ✅ Valida la estructura, firma y expiración del token.
     */
    public boolean validateJwtToken(String token) {
        try {
            Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token);
            return true;
        } catch (ExpiredJwtException e) {
            System.out.println("❌ [Auth] Token expirado: " + e.getMessage());
        } catch (UnsupportedJwtException e) {
            System.out.println("❌ [Auth] Token no soportado: " + e.getMessage());
        } catch (MalformedJwtException e) {
            System.out.println("❌ [Auth] Token malformado: " + e.getMessage());
        } catch (SignatureException e) {
            System.out.println("❌ [Auth] Firma inválida: " + e.getMessage());
        } catch (IllegalArgumentException e) {
            System.out.println("❌ [Auth] Token vacío o nulo");
        }
        return false;
    }

    /**
     * ✅ Obtiene el email (subject) almacenado en el JWT.
     */
    public String getEmailFromToken(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getSubject();
    }

    /**
     * ✅ Extrae los claims completos del token.
     */
    public Claims getAllClaimsFromToken(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }
}
