package com.papeleria.usuarios.application.usecase;

import com.papeleria.usuarios.domain.ports.UsuarioRepository;
import com.papeleria.usuarios.infrastructure.supabase.SupabaseAuthService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class DeleteUsuarioUseCase {

    private final UsuarioRepository repository;
    private final SupabaseAuthService supabaseAuthService;

    public DeleteUsuarioUseCase(UsuarioRepository repository, SupabaseAuthService supabaseAuthService) {
        this.repository = repository;
        this.supabaseAuthService = supabaseAuthService;
    }

    public void execute(Long id) {
        log.info("🗑️ Solicitando eliminación de usuario con id={}", id);

        var usuarioOpt = repository.findById(id);
        if (usuarioOpt.isEmpty()) {
            log.warn("⚠️ Usuario no encontrado con id={}", id);
            throw new IllegalArgumentException("Usuario no encontrado con id " + id);
        }

        var usuario = usuarioOpt.get();

        // Eliminar en Supabase usando supabaseId
        if (usuario.getSupabaseId() != null) {
            log.info("📤 Eliminando usuario en Supabase con supabaseId={}", usuario.getSupabaseId());
            try {
                supabaseAuthService.deleteUser(usuario.getSupabaseId());
                log.info("✅ Usuario eliminado en Supabase con supabaseId={}", usuario.getSupabaseId());
            } catch (Exception e) {
                log.error("❌ Error al eliminar usuario en Supabase con supabaseId={}", usuario.getSupabaseId(), e);
                // según tu lógica, podrías decidir si abortar o continuar con la eliminación local
            }
        } else {
            log.info("ℹ️ Usuario con id={} no tiene supabaseId, se elimina solo en base local", id);
        }

        // Eliminar en tu tabla local
        repository.deleteById(id);
        log.info("💾 Usuario eliminado en base local con id={}", id);
    }
}
