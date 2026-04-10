package com.papeleria.usuarios.infrastructure.supabase;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.HashMap;
import java.util.Map;

@Service
@Slf4j
public class SupabaseAuthService {

    private final WebClient webClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public SupabaseAuthService(
            @Value("${SUPABASE_URL}") String supabaseUrl,
            @Value("${SUPABASE_SERVICE_ROLE_KEY}") String supabaseKey) {

        this.webClient = WebClient.builder()
                .baseUrl(supabaseUrl + "/auth/v1")
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + supabaseKey)
                .defaultHeader("apikey", supabaseKey)
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    // 🔹 CREATE USER
    public String createUser(String email, String password, String nombre) {

        Map<String, Object> payload = new HashMap<>();
        payload.put("email", email);
        payload.put("password", password);
        payload.put("user_metadata", Map.of("nombre", nombre));
        payload.put("email_confirm", true);

        log.info("📤 Creando usuario en Supabase: {}", email);

        String response = webClient.post()
                .uri("/admin/users")
                .bodyValue(payload)
                .retrieve()

                // 🔥 CASO: YA EXISTE
                .onStatus(status -> status.value() == 422,
                        clientResponse -> clientResponse.bodyToMono(String.class).flatMap(body -> {
                            log.warn("⚠️ Usuario ya existe en Supabase");

                            String existingId = findUserIdByEmail(email);

                            return Mono.error(new SupabaseEmailExistsException(
                                    "Usuario ya existe", existingId));
                        }))

                // 🔥 ERROR GENERAL
                .onStatus(status -> status.isError(),
                        clientResponse -> clientResponse.bodyToMono(String.class).flatMap(body -> {
                            log.error("❌ Error Supabase: {}", body);
                            return Mono.error(new RuntimeException("Supabase error: " + body));
                        }))

                .bodyToMono(String.class)
                .block();

        try {
            JsonNode node = objectMapper.readTree(response);
            String supabaseId = node.get("id").asText();

            log.info("✅ Usuario creado en Supabase con id={}", supabaseId);
            return supabaseId;

        } catch (Exception e) {
            log.error("❌ Error parseando respuesta Supabase", e);
            throw new RuntimeException("Error obteniendo supabaseId");
        }
    }

    // 🔥 NUEVO MÉTODO CLAVE
    public String findUserIdByEmail(String email) {
        log.info("🔍 Buscando usuario en Supabase por email={}", email);

        String response = webClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/admin/users")
                        .queryParam("email", email)
                        .build())
                .retrieve()
                .bodyToMono(String.class)
                .block();

        try {
            JsonNode root = objectMapper.readTree(response);
            JsonNode users = root.get("users");

            if (users != null && users.isArray() && users.size() > 0) {
                return users.get(0).get("id").asText();
            }

            return null;

        } catch (Exception e) {
            log.error("❌ Error buscando usuario en Supabase", e);
            return null;
        }
    }

    // 🔹 UPDATE USER
    public void updateUser(String supabaseId, String email, String password, String nombre, Boolean activo) {

        if (supabaseId == null) return;

        Map<String, Object> payload = new HashMap<>();

        if (email != null) payload.put("email", email);
        if (password != null) payload.put("password", password);
        if (nombre != null) payload.put("user_metadata", Map.of("nombre", nombre));
        if (activo != null) payload.put("ban", !activo);

        log.info("🔄 Actualizando usuario en Supabase: {}", supabaseId);

        webClient.put()
                .uri("/admin/users/" + supabaseId)
                .bodyValue(payload)
                .retrieve()
                .toBodilessEntity()
                .block();

        log.info("✅ Usuario actualizado en Supabase");
    }

    // 🔹 DELETE USER
    public void deleteUser(String supabaseId) {

        if (supabaseId == null) return;

        log.info("🗑️ Eliminando usuario en Supabase: {}", supabaseId);

        webClient.delete()
                .uri("/admin/users/" + supabaseId)
                .retrieve()
                .toBodilessEntity()
                .block();

        log.info("✅ Usuario eliminado en Supabase");
    }
}