package com.papeleria.autenticacion.infrastructure.adapter;

import com.papeleria.autenticacion.domain.model.Usuario;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import java.util.Optional;
import org.json.JSONObject;

@Component
public class UsuarioPostgresAdapter {

    private final WebClient client;

    public UsuarioPostgresAdapter(
            @Value("${usuarios.api.url}") String usuariosApiUrl,
            @Value("${internal.api.token}") String internalToken) {

        this.client = WebClient.builder()
                .baseUrl(usuariosApiUrl)
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + internalToken)
                .build();
    }

    public void registerUsuario(Usuario usuario) {
        try {
            System.out.printf("🌐 [SYNC] Enviando usuario '%s' a QA-Usuarios...%n", usuario.getEmail());

            long idRol = 2L; // CLIENTE default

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
                    idRol);

            String response = client.post()
                    .uri("/api/usuarios")
                    .bodyValue(body)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            System.out.printf("✅ [SYNC OK] Usuario '%s' sincronizado con QA-Usuarios%n", usuario.getEmail());
            System.out.println("🔍 [RESPONSE] " + response);

        } catch (WebClientResponseException e) {

            int code = e.getStatusCode().value();

            if (code == 409) {
                System.out.printf("⚠️ [SYNC WARNING] Usuario '%s' ya existe%n", usuario.getEmail());
                return;
            }

            if (code == 401) {
                System.err.printf("❌ [SYNC ERROR] Token interno no válido para '%s'%n", usuario.getEmail());
                System.err.println("🧾 [BODY] " + e.getResponseBodyAsString());
                return;
            }

            System.err.printf("❌ [SYNC ERROR] %s - Código %s%n", e.getMessage(), e.getStatusCode());
            System.err.println("🧾 [BODY] " + e.getResponseBodyAsString());
        }
    }

    public boolean existsByEmail(String email) {
        try {
            System.out.printf("🔍 [CHECK] Verificando '%s'...%n", email);

            client.get()
                    .uri("/api/usuarios/email/{email}", email)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            System.out.println("✅ [CHECK OK] Existe");
            return true;

        } catch (WebClientResponseException e) {
            if (e.getStatusCode().value() == 404) {
                System.out.println("ℹ️ [CHECK] No existe (404)");
                return false;
            }
            System.err.printf("❌ [CHECK ERROR] %s%n", e.getMessage());
            return false;
        }
    }

    public Optional<Integer> getRolByEmail(String email) {
        try {
            String response = client.get()
                    .uri("/api/usuarios/email/{email}", email)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            JSONObject json = new JSONObject(response);
            int idRol = json.getInt("idRol");
            return Optional.of(idRol);

        } catch (WebClientResponseException.NotFound e) {
            System.out.println("⚠️ Usuario no encontrado");
            return Optional.empty();
        } catch (Exception e) {
            e.printStackTrace();
            return Optional.empty();
        }
    }
}
