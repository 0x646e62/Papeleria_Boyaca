package com.papeleria.autenticacion.application.usecase;

import com.papeleria.autenticacion.infrastructure.security.JwtUtils;
import org.springframework.stereotype.Service;

@Service
public class ValidateTokenUseCase {

    private final JwtUtils jwtUtils;

    public ValidateTokenUseCase(JwtUtils jwtUtils) {
        this.jwtUtils = jwtUtils;
    }

    public boolean execute(String token) {
        try {
            jwtUtils.validateJwtToken(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}