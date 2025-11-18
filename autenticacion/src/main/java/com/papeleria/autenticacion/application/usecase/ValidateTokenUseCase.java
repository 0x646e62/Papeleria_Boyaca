package com.papeleria.autenticacion.application.usecase;

import org.springframework.stereotype.Service;

import com.papeleria.autenticacion.application.AuthUseCases;

@Service
public class ValidateTokenUseCase {
    private final AuthUseCases authService;

    public ValidateTokenUseCase(AuthUseCases authService) {
        this.authService = authService;
    }

    public boolean execute(String token) {
        return authService.validateToken(token);
    }
}
