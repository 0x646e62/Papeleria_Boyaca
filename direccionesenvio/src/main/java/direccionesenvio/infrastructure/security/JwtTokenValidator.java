package direccionesenvio.infrastructure.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Collection;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class JwtTokenValidator {

    private final JwtConfig jwtConfig;

    public Authentication validateToken(String token) {
        try {
            // Supabase usa el JWT_SECRET en Base64
            SecretKey key;
            try {
                String cleanSecret = jwtConfig.getSecretKey().trim();
                byte[] decodedKey = Base64.getDecoder().decode(cleanSecret);
                key = Keys.hmacShaKeyFor(decodedKey);
            } catch (IllegalArgumentException e) {
                // Fallback a UTF-8 si no es Base64
                key = Keys.hmacShaKeyFor(jwtConfig.getSecretKey().getBytes(StandardCharsets.UTF_8));
            }

            Claims claims = Jwts.parserBuilder()
                    .setSigningKey(key)
                    .build()
                    .parseClaimsJws(token)
                    .getBody();

            String username = claims.getSubject();
            String rol = claims.get("rol", String.class);

            // Crear autenticación con el rol del token
            String authority = rol != null ? "ROLE_" + rol : "ROLE_USER";
            Collection<? extends GrantedAuthority> grantedAuthorities =
                    Collections.singletonList(new SimpleGrantedAuthority(authority));

            return new UsernamePasswordAuthenticationToken(username, null, grantedAuthorities);

        } catch (Exception e) {
            throw new RuntimeException("Invalid JWT token", e);
        }
    }

    public boolean isTokenValid(String token) {
        try {
            // Supabase usa el JWT_SECRET en Base64
            SecretKey key;
            try {
                String cleanSecret = jwtConfig.getSecretKey().trim();
                byte[] decodedKey = Base64.getDecoder().decode(cleanSecret);
                key = Keys.hmacShaKeyFor(decodedKey);
            } catch (IllegalArgumentException e) {
                // Fallback a UTF-8 si no es Base64
                key = Keys.hmacShaKeyFor(jwtConfig.getSecretKey().getBytes(StandardCharsets.UTF_8));
            }

            Jwts.parserBuilder()
                    .setSigningKey(key)
                    .build()
                    .parseClaimsJws(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
