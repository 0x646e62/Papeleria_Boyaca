package com.papeleria.autenticacion.application;

import com.papeleria.autenticacion.domain.model.Usuario;
import com.papeleria.autenticacion.domain.ports.AuthRepository;
import java.util.Optional;

import org.springframework.stereotype.Service;

@Service
public class AuthService implements AuthUseCases {

    private final AuthRepository authRepository;

    public AuthService(AuthRepository authRepository) {
        this.authRepository = authRepository;
    }

    @Override
    public Optional<String> login(String email, String password) {
        return authRepository.login(email, password);
    }

    @Override
    public Optional<Usuario> register(Usuario usuario) {
        return authRepository.register(usuario);
    }

    @Override
    public boolean validateToken(String token) {
        return authRepository.validateToken(token);
    }
}
