package com.papeleria.autenticacion.infrastructure.adapter;

import com.papeleria.autenticacion.domain.model.Usuario;
import com.papeleria.autenticacion.domain.ports.AuthRepository;
import com.papeleria.autenticacion.infrastructure.config.SupabaseConfig;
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

    @Override
    public Optional<Usuario> register(Usuario usuario) {
        try {
            String response = client.post()
                    .uri("/signup")
                    .bodyValue("{\"email\":\"" + usuario.getEmail() + "\",\"password\":\"" + usuario.getPassword() + "\"}")
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            System.out.println("✅ [REGISTER OK] Email: " + usuario.getEmail());
            System.out.println("🔍 [REGISTER RESPONSE] " + response);

            return Optional.of(usuario);

        } catch (WebClientResponseException e) {
            System.out.println("❌ [REGISTER ERROR] " + e.getStatusCode());
            System.out.println("🧾 [BODY] " + e.getResponseBodyAsString());
            return Optional.empty();

        } catch (Exception e) {
            System.out.println("⚠️ [REGISTER EXCEPTION] " + e.getMessage());
            e.printStackTrace();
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
