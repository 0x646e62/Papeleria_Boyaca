package com.papeleria.autenticacion.infrastructure.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.ResponseEntity;
import java.util.Map;

@Component
public class RecaptchaValidator {

    @Value("${recaptcha.secret.key}")
    private String secretKey;

    @Value("${recaptcha.verify.url}")
    private String verifyUrl;

    public boolean validateToken(String token) {
        try {
            String url = verifyUrl + "?secret=" + secretKey + "&response=" + token;
            RestTemplate restTemplate = new RestTemplate();
            ResponseEntity<Map> response = restTemplate.postForEntity(url, null, Map.class);
            Map<String, Object> body = response.getBody();
            return body != null && (Boolean) body.get("success");
        } catch (Exception e) {
            System.err.println("❌ Error validando reCAPTCHA: " + e.getMessage());
            return false;
        }
    }
}
