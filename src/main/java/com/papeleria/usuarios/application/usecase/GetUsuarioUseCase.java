package com.papeleria.usuarios.application.usecase;

import com.papeleria.usuarios.domain.model.Usuario;
import com.papeleria.usuarios.domain.ports.UsuarioRepository;
import org.springframework.stereotype.Service;

@Service
public class GetUsuarioUseCase {

    private final UsuarioRepository repository;

    public GetUsuarioUseCase(UsuarioRepository repository) {
        this.repository = repository;
    }

    public Usuario execute(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con id " + id));
    }
}
