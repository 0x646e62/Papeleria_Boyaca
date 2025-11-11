package gateway.infrastructure.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    @Value("${server.port:8080}")
    private String serverPort;

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("API Gateway - Papelería Boyacá")
                        .version("1.0.0")
                        .description("API Gateway centralizado para todos los microservicios de Papelería Boyacá. " +
                                "Proporciona un único punto de entrada para acceder a todos los servicios.")
                        .contact(new Contact()
                                .name("Papelería Boyacá")
                                .email("contact@papeleriaboyaca.com"))
                        .license(new License()
                                .name("Apache 2.0")
                                .url("https://www.apache.org/licenses/LICENSE-2.0.html")))
                .servers(List.of(
                        new Server()
                                .url("http://localhost:" + serverPort)
                                .description("Gateway Local"),
                        new Server()
                                .url("https://api.papeleriaboyaca.com")
                                .description("Gateway Producción")
                ));
    }
}
