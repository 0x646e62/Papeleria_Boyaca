package com.papeleria.autenticacion.infrastructure.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * 📚 Configuración de OpenAPI (Swagger UI)
 * Documenta los endpoints REST del microservicio de autenticación.
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI autenticacionOpenAPI() {
        Server localServer = new Server();
        localServer.setUrl("http://localhost:8085");
        localServer.setDescription("Servidor local de desarrollo");

        Server gatewayServer = new Server();
        gatewayServer.setUrl("http://localhost:8080");
        gatewayServer.setDescription("API Gateway");

        Contact contact = new Contact();
        contact.setName("Equipo Papelería Boyacá");
        contact.setEmail("contacto@papeleriaboyaca.com");

        License license = new License()
                .name("MIT License")
                .url("https://opensource.org/licenses/MIT");

        Info info = new Info()
                .title("🔐 API de Autenticación - Papelería Boyacá")
                .version("1.0.0")
                .description("Microservicio de autenticación con JWT y Supabase Auth.\n\n" +
                        "**Funcionalidades:**\n" +
                        "- Registro de usuarios\n" +
                        "- Inicio de sesión (Login)\n" +
                        "- Validación de tokens JWT\n" +
                        "- Integración con Supabase Auth\n\n" +
                        "**Cómo usar:**\n" +
                        "1. Usa `/api/auth/register` para crear un usuario\n" +
                        "2. Usa `/api/auth/login` para obtener tu token JWT\n" +
                        "3. Haz clic en el botón 🔓 **Authorize** arriba\n" +
                        "4. Pega tu token (sin 'Bearer ') y haz clic en **Authorize**\n" +
                        "5. Ahora puedes probar `/api/auth/validate` autenticado")
                .contact(contact)
                .license(license);

        // Definir el esquema de seguridad JWT
        SecurityScheme securityScheme = new SecurityScheme()
                .name("Bearer Authentication")
                .type(SecurityScheme.Type.HTTP)
                .scheme("bearer")
                .bearerFormat("JWT")
                .description("Ingresa el token JWT obtenido del endpoint /api/auth/login");

        SecurityRequirement securityRequirement = new SecurityRequirement()
                .addList("Bearer Authentication");

        return new OpenAPI()
                .info(info)
                .servers(List.of(localServer, gatewayServer))
                .components(new Components().addSecuritySchemes("Bearer Authentication", securityScheme))
                .addSecurityItem(securityRequirement);
    }
}
