package direccionesenvio.infrastructure.security;

import lombok.Getter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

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

}
