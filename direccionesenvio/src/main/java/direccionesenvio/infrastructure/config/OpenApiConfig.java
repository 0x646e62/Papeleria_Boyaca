package direccionesenvio.infrastructure.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeIn;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Contact;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.annotations.servers.Server;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
        info = @Info(
                title = "API Direcciones de Envío - Papelería Boyacá",
                version = "1.0",
                description = "API REST para la gestión de direcciones de envío",
                contact = @Contact(
                        name = "Papelería Boyacá",
                        email = "contacto@papeleriaboyaca.com"
                )
        ),
        servers = {
                @Server(
                        url = "http://localhost:8084",
                        description = "Servidor local de desarrollo"
                ),
                @Server(
                        url = "https://api.papeleriaboyaca.com",
                        description = "Servidor de producción"
                )
        },
        security = @SecurityRequirement(name = "bearerAuth")
)
@SecurityScheme(
        name = "bearerAuth",
        description = "Autenticación JWT. Ingrese el token JWT en el formato: Bearer {token}",
        scheme = "bearer",
        type = SecuritySchemeType.HTTP,
        bearerFormat = "JWT",
        in = SecuritySchemeIn.HEADER
)
public class OpenApiConfig {
}
