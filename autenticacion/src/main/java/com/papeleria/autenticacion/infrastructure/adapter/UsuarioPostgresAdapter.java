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
                    idRol);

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
            System.err.printf("⚠️ [SYNC EXCEPTION] Error al sincronizar '%s': %s%n", usuario.getEmail(),
                    e.getMessage());
        }
    }

    public boolean existsByEmail(String email) {
        try {
            System.out.printf("🔍 [CHECK] Verificando si existe usuario '%s' en QA-Usuarios...%n", email);

            String response = client.get()
                    .uri(uriBuilder -> uriBuilder.path("/api/usuarios/email/{email}").build(email))
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            // Si el microservicio devuelve 200, asumimos que el usuario existe
            System.out.println("✅ [CHECK OK] Usuario encontrado en QA-Usuarios.");
            return true;
        } catch (WebClientResponseException e) {
            if (e.getStatusCode().value() == 404) {
                System.out.println("ℹ️ [CHECK] Usuario no encontrado (404).");
                return false;
            }
            System.err.printf("❌ [CHECK ERROR] %s%n", e.getMessage());
            return false;
        } catch (Exception e) {
            System.err.printf("⚠️ [CHECK EXCEPTION] Error al verificar '%s': %s%n", email, e.getMessage());
            return false;
        }
    }

    public Optional<Integer> getRolByEmail(String email) {
    try {
        String response = client.get()
                .uri(uriBuilder -> uriBuilder.path("/api/usuarios/email/{email}").build(email))
                .retrieve()
                .bodyToMono(String.class)
                .block();

        // 🔍 Aquí parseas el JSON y extraes el idRol
        JSONObject json = new JSONObject(response);
        int idRol = json.getInt("idRol");
        return Optional.of(idRol);
    } catch (WebClientResponseException.NotFound e) {
        System.out.println("⚠️ Usuario no encontrado en QA-Usuarios");
        return Optional.empty();
    } catch (Exception e) {
        e.printStackTrace();
        return Optional.empty();
    }
}


}
