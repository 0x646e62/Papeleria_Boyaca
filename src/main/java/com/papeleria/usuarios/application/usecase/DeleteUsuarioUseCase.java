package com.papeleria.usuarios.application.usecase;

import com.papeleria.usuarios.domain.ports.UsuarioRepository;
import org.springframework.stereotype.Service;

@Service
public class DeleteUsuarioUseCase {

    private final UsuarioRepository repository;

    public DeleteUsuarioUseCase(UsuarioRepository repository) {
        this.repository = repository;
    }

    public void execute(Long id) {
        if (repository.findById(id).isEmpty()) {
            throw new IllegalArgumentException("Usuario no encontrado con id " + id);
        }
        repository.deleteById(id);
    }
}
