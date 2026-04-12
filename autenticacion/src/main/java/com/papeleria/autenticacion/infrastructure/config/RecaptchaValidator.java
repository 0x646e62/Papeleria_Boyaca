package com.papeleria.autenticacion.infrastructure.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Component
public class RecaptchaValidator {

    @Value("${recaptcha.secret.key}")
    private String secretKey;

    @Value("${recaptcha.verify.url:https://www.google.com/recaptcha/api/siteverify}")
    private String verifyUrl;

    public boolean validateToken(String token) {
        // ✅ Bypass para el panel de administración
        if ("ADMIN_BYPASS".equals(token)) {
            System.out.println("⚠️ [reCAPTCHA] ADMIN_BYPASS - creación desde admin");
            return true;
        }

        System.out.println("🧠 [reCAPTCHA] Validando token invisible...");
        if (token == null || token.isEmpty()) {
            System.err.println("⚠️ Token vacío o nulo recibido desde el frontend.");
            return false;
        }

        try {
            // ✅ Configurar RestTemplate con timeout (previene bloqueos)
            SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
            factory.setConnectTimeout(5000); // 5 segundos
            factory.setReadTimeout(5000); // 5 segundos
            RestTemplate restTemplate = new RestTemplate(factory);

            // 🔹 Cuerpo de la petición
            MultiValueMap<String, String> params = new LinkedMultiValueMap<>();
            params.add("secret", secretKey);
            params.add("response", token);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

            HttpEntity<MultiValueMap<String, String>> request = new HttpEntity<>(params, headers);

            // 🔹 Hacer petición a la API de Google
            ResponseEntity<Map> response = restTemplate.postForEntity(verifyUrl, request, Map.class);
            Map<String, Object> body = response.getBody();

            if (body == null) {
                System.err.println("❌ [reCAPTCHA] Respuesta vacía de Google.");
                return false;
            }

            System.out.println("📩 [reCAPTCHA] Respuesta de Google: " + body);

            boolean success = Boolean.TRUE.equals(body.get("success"));
            String hostname = (String) body.get("hostname");
            Object errors = body.get("error-codes");

            if (!success) {
                System.err.println("⚠️ [reCAPTCHA] Falló la validación: " + errors);
                // 🔸 Si fue timeout-or-duplicate, simplemente rechazamos sin bloquear el
                // backend
                return false;
            }

            // ✅ Validación opcional de dominio
            if (hostname != null && !hostname.contains("localhost") && !hostname.contains("papeleriaboyaca")) {
                System.err.println("⚠️ [reCAPTCHA] Hostname no coincide: " + hostname);
                return false;
            }

            System.out.println("✅ [reCAPTCHA] Token válido y hostname autorizado.");
            return true;

        } catch (Exception e) {
            System.err.println("🔥 [reCAPTCHA] Error al validar token: " + e.getMessage());
            return false;
        }
    }
}
