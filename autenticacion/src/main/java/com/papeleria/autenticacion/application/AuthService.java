package com.papeleria.autenticacion.application;

import com.papeleria.autenticacion.application.usecase.LoginUseCase;
import com.papeleria.autenticacion.application.usecase.RegisterUseCase;
import com.papeleria.autenticacion.application.usecase.ValidateTokenUseCase;
import com.papeleria.autenticacion.domain.model.Usuario;
import com.papeleria.autenticacion.infrastructure.web.dto.LoginResponse;

import org.springframework.stereotype.Service;

@Service
public class AuthService implements AuthUseCases {

    private final LoginUseCase loginUseCase;
    private final RegisterUseCase registerUseCase;
    private final ValidateTokenUseCase validateTokenUseCase;

    public AuthService(LoginUseCase loginUseCase,
            RegisterUseCase registerUseCase,
            ValidateTokenUseCase validateTokenUseCase) {
        this.loginUseCase = loginUseCase;
        this.registerUseCase = registerUseCase;
        this.validateTokenUseCase = validateTokenUseCase;
    }

    @Override
public LoginResponse login(String email, String password) {
    return loginUseCase.execute(email, password);
}
    @Override
    public void register(Usuario usuario) {
        registerUseCase.execute(usuario);
    }

    @Override
    public boolean validateToken(String token) {
        return validateTokenUseCase.execute(token);
    }
}