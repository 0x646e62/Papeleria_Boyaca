package com.papeleria.usuarios.application.usecase;

import com.papeleria.usuarios.domain.model.Usuario;
import com.papeleria.usuarios.domain.ports.UsuarioRepository;
import com.papeleria.usuarios.infrastructure.supabase.SupabaseAuthService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class DeleteUsuarioUseCase {

    private final UsuarioRepository repository;
    private final SupabaseAuthService supabaseAuthService;

    public DeleteUsuarioUseCase(UsuarioRepository repository,
                                SupabaseAuthService supabaseAuthService) {
        this.repository = repository;
        this.supabaseAuthService = supabaseAuthService;
    }

    public void execute(Long id) {
        log.info("🗑️ Eliminando usuario id={}", id);

        Usuario usuario = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con id " + id));

        // ✅ Eliminar de Supabase Auth primero
        if (usuario.getSupabaseId() != null && !usuario.getSupabaseId().isBlank()) {
            try {
                supabaseAuthService.deleteUser(usuario.getSupabaseId());
                log.info("✅ Usuario eliminado de Supabase Auth: {}", usuario.getSupabaseId());
            } catch (Exception e) {
                // No bloquear — si Supabase falla igual borramos de BD
                log.warn("⚠️ No se pudo eliminar de Supabase Auth ({}): {}", 
                         usuario.getSupabaseId(), e.getMessage());
            }
        } else {
            log.warn("⚠️ Usuario id={} no tiene supabaseId, se omite paso Supabase", id);
        }

        // Eliminar de BD local
        repository.deleteById(id);

        log.info("✅ Usuario eliminado en base local id={}", id);
    }
}