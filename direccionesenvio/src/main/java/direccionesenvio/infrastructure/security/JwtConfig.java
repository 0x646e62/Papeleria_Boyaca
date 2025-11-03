package direccionesenvio.infrastructure.security;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "security.jwt")
@Getter
@Setter
public class JwtConfig {

    private String secretKey = "SecretKeyToGenJWTsForMSDireccionesEnvioSecretKeyToGenJWTsForMSDireccionesEnvio";
    private long expiration = 86400000; // 24 hours in milliseconds

}
