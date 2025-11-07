package com.papeleria.autenticacion.application.usecase;

import com.papeleria.autenticacion.domain.ports.AuthRepository;
import com.papeleria.autenticacion.infrastructure.security.JwtUtils;
import org.springframework.stereotype.Service;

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

        // ✅ Genera token y lo devuelve al frontend
        return jwtUtils.generateJwtToken(email);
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
