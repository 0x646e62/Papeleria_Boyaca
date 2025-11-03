package com.papeleria.autenticacion.application.usecase;

import org.springframework.stereotype.Service;

import com.papeleria.autenticacion.application.AuthUseCases;

@Service
public class LoginUseCase {
    private final AuthUseCases authService;

    public LoginUseCase(AuthUseCases authService) {
        this.authService = authService;
    }

    public String execute(String email, String password) {
        return authService.login(email, password)
                .orElseThrow(() -> new RuntimeException("Credenciales inválidas"));
    }
}
