package com.papeleria.autenticacion.infrastructure.adapter;

import com.papeleria.autenticacion.domain.model.Usuario;
import com.papeleria.autenticacion.domain.ports.AuthRepository;
import com.papeleria.autenticacion.infrastructure.config.SupabaseConfig;
import org.json.JSONObject;
import org.springframework.stereotype.Repository;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.util.Optional;

@Repository
public class SupabaseAuthAdapter implements AuthRepository {

    private final WebClient client;

    public SupabaseAuthAdapter(SupabaseConfig config) {
        this.client = WebClient.builder()
                .baseUrl(config.getUrl() + "/auth/v1")
                .defaultHeader("apikey", config.getServiceRoleKey())
                .defaultHeader("Authorization", "Bearer " + config.getServiceRoleKey())
                .defaultHeader("Content-Type", "application/json")
                .build();
    }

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

            if (response != null) {
                JSONObject json = new JSONObject(response);

                // ✅ El UUID viene dentro del objeto "user"
                String supabaseId = null;
                if (json.has("user") && !json.isNull("user")) {
                    supabaseId = json.getJSONObject("user").optString("id", null);
                }
                // Fallback: a veces viene directo en la raíz
                if (supabaseId == null || supabaseId.isBlank()) {
                    supabaseId = json.optString("id", null);
                }

                System.out.println("🔑 [SUPABASE ID] " + supabaseId);
                return Optional.ofNullable(supabaseId);
            }

            return Optional.empty();

        } catch (WebClientResponseException e) {
            int code = e.getStatusCode().value();

            if (devMode && (code == 429 || code == 400)) {
                System.out.println("⚠️ [DEV MODE] Supabase limitado o usuario existente → continuar");
                return Optional.of("DEV_OK");
            }

            System.out.println("❌ [REGISTER ERROR] " + e.getResponseBodyAsString());
            return Optional.empty();

        } catch (Exception e) {
            System.out.println("⚠️ [REGISTER EXCEPTION] " + e.getMessage());
            return Optional.empty();
        }
    }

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

            // ← Extraer access_token de Supabase y devolverlo
            if (response != null) {
                JSONObject json = new JSONObject(response);
                String supabaseAccessToken = json.optString("access_token", null);
                System.out.println("🔑 [SUPABASE TOKEN] " + supabaseAccessToken);
                return Optional.ofNullable(supabaseAccessToken);
            }

            return Optional.empty();

        } catch (WebClientResponseException e) {
            System.out.println("❌ [LOGIN ERROR] " + e.getStatusCode());
            return Optional.empty();
        } catch (Exception e) {
            System.out.println("⚠️ [LOGIN EXCEPTION] " + e.getMessage());
            return Optional.empty();
        }
    }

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