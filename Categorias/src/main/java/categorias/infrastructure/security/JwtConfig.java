package categorias.infrastructure.security;

import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import lombok.Getter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;

/**
 * Configuración de JWT para validación de tokens de Supabase Auth.
 * Lee las variables de entorno necesarias para validar tokens JWT.
 */
@Configuration
@Getter
public class JwtConfig {

    @Value("${supabase.jwt-secret}")
    private String secretKey;

    @Value("${supabase.url}")
    private String supabaseUrl;

    public SecretKey getSigningKey() {
        byte[] keyBytes = secretKey.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
