package productos.infrastructure.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("API Papelería Boyacá - Microservicio de Productos")
                        .version("1.0.0")
                        .description("API REST para la gestión de productos de la papelería. " +
                                "Implementado con arquitectura hexagonal, permite gestionar productos, " +
                                "stock, precios y su relación con categorías.")
                        .contact(new Contact()
                                .name("Equipo de Desarrollo")
                                .email("dev@papeleriaboyaca.com"))
                        .license(new License()
                                .name("MIT License")
                                .url("https://opensource.org/licenses/MIT")))
                .servers(List.of(
                        new Server()
                                .url("http://localhost:8082")
                                .description("Servidor Local - Desarrollo"),
                        new Server()
                                .url("https://api.papeleriaboyaca.com/productos")
                                .description("Servidor Producción")
                ));
    }
}
