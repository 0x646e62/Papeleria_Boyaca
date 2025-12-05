package com.papeleria.usuarios.infrastructure.supabase;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.ClientResponse;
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
                .baseUrl(supabaseUrl + "/auth/v1") // ✅ URL base del Auth API
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + supabaseKey)
                .defaultHeader("apikey", supabaseKey) // ✅ header obligatorio
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    // 🔹 Crear usuario en Supabase
    public String createUser(String email, String password, String nombre) {
        Map<String, Object> payload = Map.of(
                "email", email,
                "password", password,
                "user_metadata", Map.of("nombre", nombre));

        log.info("📤 Creando usuario en Supabase: email={}, nombre={}", email, nombre);

        String response = webClient.post()
                .uri("/admin/users")
                .bodyValue(payload)
                .retrieve()
                .onStatus(status -> status.isError(),
                        clientResponse -> clientResponse.bodyToMono(String.class).flatMap(body -> {
                            log.error("❌ Error Supabase (createUser): status={}, body={}", clientResponse.statusCode(),
                                    body);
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
            log.error("❌ Error parseando respuesta de Supabase: {}", response, e);
            throw new RuntimeException("No se pudo extraer el id de Supabase", e);
        }
    }

    // 🔹 Actualizar usuario en Supabase
    public void updateUser(String supabaseId, String email, String password) {
        if (supabaseId == null || supabaseId.isBlank()) {
            log.warn("⚠️ SupabaseId vacío, no se puede actualizar en Supabase");
            return; // 👈 solo informa, no rompe
        }

        Map<String, Object> payload = new HashMap<>();
        if (email != null && !email.isBlank()) {
            payload.put("email", email);
        }
        if (password != null && !password.isBlank()) {
            payload.put("password", password);
        }

        log.info("🔄 Actualizando usuario en Supabase: supabaseId={}, payload={}", supabaseId, payload);

        ClientResponse response = webClient.put()
                .uri("/admin/users/" + supabaseId)
                .bodyValue(payload)
                .exchangeToMono(clientResponse -> {
                    if (clientResponse.statusCode().isError()) {
                        return clientResponse.bodyToMono(String.class).flatMap(body -> {
                            log.error("❌ Error Supabase (updateUser): status={}, body={}", clientResponse.statusCode(),
                                    body);
                            return Mono.error(new RuntimeException("Supabase error: " + body));
                        });
                    }
                    log.info("📥 Respuesta Supabase (updateUser): status={}", clientResponse.statusCode());
                    return Mono.just(clientResponse);
                })
                .block();

        if (response == null) {
            log.warn("⚠️ No se recibió respuesta de Supabase al actualizar usuario supabaseId={}", supabaseId);
        }
    }

    // 🔹 Eliminar usuario en Supabase
    public void deleteUser(String supabaseId) {
        log.info("🗑️ Eliminando usuario en Supabase: supabaseId={}", supabaseId);

        ClientResponse response = webClient.delete()
                .uri("/admin/users/" + supabaseId)
                .exchangeToMono(clientResponse -> {
                    if (clientResponse.statusCode().isError()) {
                        return clientResponse.bodyToMono(String.class).flatMap(body -> {
                            log.error("❌ Error Supabase (deleteUser): status={}, body={}", clientResponse.statusCode(),
                                    body);
                            return Mono.error(new RuntimeException("Supabase error: " + body));
                        });
                    }
                    log.info("📥 Respuesta Supabase (deleteUser): status={}", clientResponse.statusCode());
                    return Mono.just(clientResponse);
                })
                .block();

        if (response == null) {
            log.warn("⚠️ No se recibió respuesta de Supabase al eliminar usuario supabaseId={}", supabaseId);
        }
    }
}
