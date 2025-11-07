package com.papeleria.autenticacion.infrastructure.adapter;

import com.papeleria.autenticacion.domain.model.Usuario;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

@Component
public class UsuarioPostgresAdapter {

    private final WebClient client;

    public UsuarioPostgresAdapter(
            @Value("${usuarios.api.url}") String usuariosApiUrl,
            @Value("${internal.api.token}") String internalToken
    ) {
        // ✅ WebClient configurado con token interno desde .env
        this.client = WebClient.builder()
                .baseUrl(usuariosApiUrl)
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .defaultHeader(HttpHeaders.AUTHORIZATION, internalToken)
                .build();
    }

    /**
     * Sincroniza un usuario recién registrado con el microservicio QA-Usuarios.
     */
    public void registerUsuario(Usuario usuario) {
        try {
            System.out.printf("🌐 [SYNC] Enviando usuario '%s' a QA-Usuarios...%n", usuario.getEmail());

            // ID de rol por defecto (2 = CLIENTE, ver roles_service.roles)
            long idRol = 2L; // Rol por defecto (CLIENTE)

            String body = """
                {
                    "nombre": "%s",
                    "email": "%s",
                    "contrasena": "%s",
                    "idRol": %d
                }
            """.formatted(
                    usuario.getNombre(),
                    usuario.getEmail(),
                    usuario.getPassword(),
                    idRol
            );

            String response = client.post()
                    .bodyValue(body)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            System.out.printf("✅ [SYNC OK] Usuario '%s' sincronizado con QA-Usuarios%n", usuario.getEmail());
            System.out.println("🔍 [RESPONSE] " + response);

        } catch (WebClientResponseException e) {
            // ✅ Manejo limpio de duplicado (409) o error 401
            int code = e.getStatusCode().value();
            if (code == 409) {
                System.out.printf("⚠️ [SYNC WARNING] Usuario '%s' ya existe en QA-Usuarios%n", usuario.getEmail());
                return;
            }
            if (code == 401) {
                System.err.printf("❌ [SYNC ERROR] Token interno no válido o ausente para '%s'%n", usuario.getEmail());
                System.err.println("🧾 [BODY] " + e.getResponseBodyAsString());
                return;
            }
            System.err.printf("❌ [SYNC ERROR] %s - Código %s%n", e.getMessage(), e.getStatusCode());
            System.err.println("🧾 [BODY] " + e.getResponseBodyAsString());
        } catch (Exception e) {
            System.err.printf("⚠️ [SYNC EXCEPTION] Error al sincronizar '%s': %s%n", usuario.getEmail(), e.getMessage());
        }
    }
}
