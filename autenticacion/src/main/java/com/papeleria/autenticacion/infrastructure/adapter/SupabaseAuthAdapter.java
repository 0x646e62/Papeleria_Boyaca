package com.papeleria.autenticacion.infrastructure.adapter;

import com.papeleria.autenticacion.domain.model.Usuario;
import com.papeleria.autenticacion.domain.ports.AuthRepository;
import com.papeleria.autenticacion.infrastructure.config.SupabaseConfig;
import org.springframework.stereotype.Repository;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import org.json.JSONObject;

import java.util.Optional;

@Repository
public class SupabaseAuthAdapter implements AuthRepository {

    private final WebClient client;

    public SupabaseAuthAdapter(SupabaseConfig config) {

        // ==============================
        // 🔹 Configuración segura de cliente Supabase
        // ==============================
        this.client = WebClient.builder()
                .baseUrl(config.getUrl() + "/auth/v1")
                .defaultHeader("apikey", config.getServiceRoleKey())
                .defaultHeader("Authorization", "Bearer " + config.getServiceRoleKey())
                .defaultHeader("Content-Type", "application/json")
                .build();
    }

    // ======================================
    // 🧩 REGISTRO (solo en Supabase)
    // ======================================
    @Override
    public Optional<String> register(Usuario usuario) {
        boolean devMode = "dev".equalsIgnoreCase(System.getenv("SPRING_PROFILES_ACTIVE"));

        try {
            String response = client.post()
                    .uri("/signup")
                    .bodyValue("""
                                {
                                    "email": "%s",
                                    "password": "%s"
                                }
                            """.formatted(usuario.getEmail(), usuario.getPassword()))
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            System.out.println("✅ [REGISTER OK] " + usuario.getEmail());

            // ✅ Extraer el supabaseId (UUID) de la respuesta
            if (response != null) {
                JSONObject json = new JSONObject(response);
                String supabaseId = json.optString("id", null);
                System.out.println("🔑 [SUPABASE ID] " + supabaseId);
                return Optional.ofNullable(supabaseId);
            }

            return Optional.empty();

        } catch (WebClientResponseException e) {
            int code = e.getStatusCode().value();

            if (devMode && (code == 429 || code == 400)) {
                System.out.println("⚠️ [DEV MODE] Supabase limitado → continuar");
                return Optional.of("DEV_OK");
            }

            System.out.println("❌ [REGISTER ERROR] " + e.getResponseBodyAsString());
            return Optional.empty();

        } catch (Exception e) {
            System.out.println("⚠️ [REGISTER EXCEPTION] " + e.getMessage());
            return Optional.empty();
        }
    }

    // ======================================
    // 🔍 LOGIN
    // ======================================
    @Override
    public Optional<String> login(String email, String password) {
        try {
            String response = client.post()
                    .uri("/token?grant_type=password")
                    .bodyValue("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}")
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            System.out.println("✅ [LOGIN OK] Email: " + email);
            System.out.println("🔍 [LOGIN RESPONSE] " + response);
            return Optional.ofNullable(response);

        } catch (WebClientResponseException e) {
            System.out.println("❌ [LOGIN ERROR] " + e.getStatusCode());
            System.out.println("🧾 [BODY] " + e.getResponseBodyAsString());
            return Optional.empty();

        } catch (Exception e) {
            System.out.println("⚠️ [LOGIN EXCEPTION] " + e.getMessage());
            e.printStackTrace();
            return Optional.empty();
        }
    }

    // ======================================
    // 🔍 VALIDAR TOKEN
    // ======================================
    @Override
    public boolean validateToken(String token) {
        try {
            String response = client.get()
                    .uri("/user")
                    .header("Authorization", "Bearer " + token)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            System.out.println("✅ [TOKEN VALID] Response: " + response);
            return true;

        } catch (WebClientResponseException e) {
            System.out.println("❌ [TOKEN ERROR] " + e.getStatusCode());
            System.out.println("🧾 [BODY] " + e.getResponseBodyAsString());
            return false;

        } catch (Exception e) {
            System.out.println("⚠️ [TOKEN EXCEPTION] " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }
}
