package com.papeleria.autenticacion.application.usecase;

import com.papeleria.autenticacion.domain.ports.AuthRepository;
import com.papeleria.autenticacion.infrastructure.security.JwtUtils;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class LoginUseCase {

    private final AuthRepository authRepository;
    private final JwtUtils jwtUtils;

    public LoginUseCase(AuthRepository authRepository, JwtUtils jwtUtils) {
        this.authRepository = authRepository;
        this.jwtUtils = jwtUtils;
    }

    public String execute(String email, String password) {
        var loginResult = authRepository.login(email, password);

        if (loginResult.isEmpty()) {
            throw new RuntimeException("Credenciales inválidas");
        }

        // ✅ Generar claims básicos por defecto (CLIENTE)
        Map<String, Object> claims = Map.of(
                "role", "CLIENTE",
                "email", email
        );

        // ✅ Genera token JWT con claims
        return jwtUtils.generateJwtToken(email, claims);
    }

    public boolean validateToken(String token) {
        try {
            jwtUtils.validateJwtToken(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
