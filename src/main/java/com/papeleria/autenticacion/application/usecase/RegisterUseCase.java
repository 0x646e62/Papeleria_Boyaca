package com.papeleria.autenticacion.application.usecase;

import org.springframework.stereotype.Service;

import com.papeleria.autenticacion.application.AuthUseCases;
import com.papeleria.autenticacion.domain.model.Usuario;
import com.papeleria.autenticacion.infrastructure.adapter.UsuarioPostgresAdapter;

@Service
public class RegisterUseCase {
    private final AuthUseCases authService;
    private final UsuarioPostgresAdapter usuarioPostgresAdapter;

    public RegisterUseCase(AuthUseCases authService, UsuarioPostgresAdapter usuarioPostgresAdapter) {
        this.authService = authService;
        this.usuarioPostgresAdapter = usuarioPostgresAdapter;
    }

    public Usuario execute(Usuario usuario) {
        // Registra en Supabase Auth
        authService.register(usuario)
                .orElseThrow(() -> new RuntimeException("Error al registrar en Supabase Auth"));

        // Guarda el perfil en la base local (hash incluido)
        usuarioPostgresAdapter.registerUsuario(usuario);

        return usuario;
    }
}
