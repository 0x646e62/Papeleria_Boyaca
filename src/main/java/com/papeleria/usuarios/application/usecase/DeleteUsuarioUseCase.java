package com.papeleria.usuarios.application.usecase;

import com.papeleria.usuarios.domain.ports.UsuarioRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class DeleteUsuarioUseCase {

    private final UsuarioRepository repository;

    public DeleteUsuarioUseCase(UsuarioRepository repository) {
        this.repository = repository;
    }

    public void execute(Long id) {

        log.info("🗑️ Eliminando usuario id={}", id);

        repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con id " + id));

        repository.deleteById(id);

        log.info("✅ Usuario eliminado en base local id={}", id);
    }
}
