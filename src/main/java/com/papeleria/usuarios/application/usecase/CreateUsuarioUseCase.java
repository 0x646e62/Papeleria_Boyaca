package com.papeleria.usuarios.application.usecase;

import com.papeleria.usuarios.domain.model.Usuario;
import com.papeleria.usuarios.domain.ports.UsuarioRepository;

import lombok.extern.slf4j.Slf4j;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Slf4j
public class CreateUsuarioUseCase {

    private final UsuarioRepository usuarioRepository;

    public CreateUsuarioUseCase(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional
    public Usuario execute(Usuario usuario) {
        log.info("💾 Guardando usuario en base local: email={}", usuario.getEmail());

        // 🔹 Validación básica
        if (usuario.getEmail() == null || usuario.getEmail().isBlank()) {
            throw new IllegalArgumentException("El email es obligatorio");
        }

        
        if (usuario.getSupabaseId() == null || usuario.getSupabaseId().isBlank()) {
            throw new IllegalStateException("El supabaseId es obligatorio");
        }

        // 🔹 Rol por defecto
        if (usuario.getIdRol() == null) {
            usuario.setIdRol(2L);
        }

        Usuario saved = usuarioRepository.save(usuario);

        log.info("✅ Usuario guardado con id={} y supabaseId={}",
                saved.getId(), saved.getSupabaseId());

        return saved;
    }
}