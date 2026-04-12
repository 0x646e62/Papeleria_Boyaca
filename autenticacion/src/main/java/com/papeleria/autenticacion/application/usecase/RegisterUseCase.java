package com.papeleria.autenticacion.application.usecase;

import com.papeleria.autenticacion.domain.model.Usuario;
import com.papeleria.autenticacion.infrastructure.adapter.SupabaseAuthAdapter;
import com.papeleria.autenticacion.infrastructure.adapter.UsuarioPostgresAdapter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class RegisterUseCase {

    private final SupabaseAuthAdapter supabaseAdapter;
    private final UsuarioPostgresAdapter usuarioPostgresAdapter;

    public RegisterUseCase(SupabaseAuthAdapter supabaseAdapter,
            UsuarioPostgresAdapter usuarioPostgresAdapter) {
        this.supabaseAdapter = supabaseAdapter;
        this.usuarioPostgresAdapter = usuarioPostgresAdapter;
    }

    public void execute(Usuario usuario) {

        log.info("🟢 Registrando usuario: {}", usuario.getEmail());

        // 🔹 Validaciones
        if (usuario.getEmail() == null || usuario.getEmail().isBlank()) {
            throw new IllegalArgumentException("Email obligatorio");
        }
        if (usuario.getPassword() == null || usuario.getPassword().isBlank()) {
            throw new IllegalArgumentException("Contraseña obligatoria");
        }
        if (usuario.getPassword().length() < 6) {
            throw new IllegalArgumentException("La contraseña debe tener mínimo 6 caracteres");
        }
        if (usuario.getNombre() == null || usuario.getNombre().isBlank()) {
            throw new IllegalArgumentException("Nombre obligatorio");
        }

        // 🔹 Validar existencia
        if (usuarioPostgresAdapter.existsByEmail(usuario.getEmail())) {
            throw new IllegalStateException("El usuario ya existe");
        }

        try {
            // 🔥 1. Registrar en Supabase y obtener supabaseId
            var result = supabaseAdapter.register(usuario);

            if (result.isEmpty()) {
                throw new RuntimeException("Error creando usuario en Supabase");
            }

            log.info("✅ Usuario creado en Supabase");

            String supabaseId = result.get();

            // ✅ Setear supabaseId si es válido
            if (supabaseId != null && !supabaseId.isBlank() && !"DEV_OK".equals(supabaseId)) {
                usuario.setSupabaseId(supabaseId);
                log.info("🔑 supabaseId asignado: {}", supabaseId);
            } else if ("DEV_OK".equals(supabaseId)) {
                log.warn("⚠️ DEV MODE - supabaseId no disponible");
            }

            // 🔥 2. Sincronizar en usuarios_service con supabaseId
            usuarioPostgresAdapter.registerUsuario(usuario);

            log.info("💾 Usuario sincronizado en usuarios_service");

        } catch (Exception e) {
            log.error("❌ Error en registro: {}", e.getMessage());
            throw new RuntimeException("Error en registro de usuario");
        }
    }

    public boolean existsByEmail(String email) {
        return usuarioPostgresAdapter.existsByEmail(email);
    }
}