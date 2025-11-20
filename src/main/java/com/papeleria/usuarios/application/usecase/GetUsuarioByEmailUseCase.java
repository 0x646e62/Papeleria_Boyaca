package com.papeleria.usuarios.application.usecase;

import com.papeleria.usuarios.domain.model.Usuario;
import com.papeleria.usuarios.domain.ports.UsuarioRepository;
import org.springframework.stereotype.Service;

@Service
public class GetUsuarioByEmailUseCase {

    private final UsuarioRepository repository;

    public GetUsuarioByEmailUseCase(UsuarioRepository repository) {
        this.repository = repository;
    }

    public Usuario execute(String email) {
        return repository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con email " + email));
    }
}
