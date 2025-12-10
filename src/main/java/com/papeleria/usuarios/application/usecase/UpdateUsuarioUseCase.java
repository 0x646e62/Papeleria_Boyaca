package com.papeleria.usuarios.application.usecase;

import com.papeleria.usuarios.domain.model.Usuario;
import com.papeleria.usuarios.domain.ports.UsuarioRepository;
import com.papeleria.usuarios.infrastructure.supabase.SupabaseAuthService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class UpdateUsuarioUseCase {

    private final UsuarioRepository repository;
    private final SupabaseAuthService supabaseAuthService;
    private final PasswordEncoder passwordEncoder;

    public UpdateUsuarioUseCase(UsuarioRepository repository,
            SupabaseAuthService supabaseAuthService,
            PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.supabaseAuthService = supabaseAuthService;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Actualiza un usuario según su rol:
     * - CLIENTE: solo puede cambiar nombre y contraseña.
     * - ADMIN: puede cambiar nombre, email, contraseña, estado activo y rol.
     */
    public Usuario execute(Long id, String nombre, String email, String contrasena, Boolean activo, Long nuevoIdRol) {
        log.info("🔄 Actualizando usuario id={}", id);

        Usuario usuario = repository.findById(id)
                .orElseThrow(() -> {
                    log.warn("⚠️ Usuario no encontrado con id={}", id);
                    return new IllegalArgumentException("Usuario no encontrado con id " + id);
                });

        String plainPasswordForSupabase = null;

        if (nombre != null && !nombre.isBlank()) {
            usuario.rename(nombre);
            log.debug("✏️ Cambió nombre a '{}'", nombre);
        }
        if (email != null && !email.isBlank()) {
            usuario.changeEmail(email);
            log.debug("📧 Cambió email a '{}'", email);
        }
        if (contrasena != null && !contrasena.isBlank()) {
            String encryptedPassword = passwordEncoder.encode(contrasena);
            usuario.changePassword(encryptedPassword);
            plainPasswordForSupabase = contrasena;
            log.debug("🔒 Cambió contraseña");
        }
        if (activo != null) {
            if (activo) {
                usuario.activate();
                log.debug("✅ Activó usuario");
            } else {
                usuario.deactivate();
                log.debug("🚫 Desactivó usuario");
            }
        }
        // 👇 Solo si decides permitir cambio de rol
        if (nuevoIdRol != null && !nuevoIdRol.equals(usuario.getIdRol())) {
            usuario.setIdRol(nuevoIdRol);
            log.debug("🔄 Cambió rol a idRol={}", nuevoIdRol);
        }

        // 🔹 Sincronizar con Supabase
        if (usuario.getSupabaseId() != null) {
            log.info("📤 Sincronizando cambios con Supabase: supabaseId={}", usuario.getSupabaseId());
            try {
                supabaseAuthService.updateUser(
                        usuario.getSupabaseId(),
                        usuario.getEmail(),
                        plainPasswordForSupabase,
                        usuario.getNombre(),
                        usuario.isActivo());
                log.info("✅ Usuario sincronizado con Supabase");
            } catch (Exception e) {
                log.error("❌ Error al sincronizar usuario con Supabase supabaseId={}", usuario.getSupabaseId(), e);
                throw e;
            }
        }

        Usuario saved = repository.save(usuario);
        log.info("💾 Usuario actualizado en base local con id={}, rol={}", saved.getId(), saved.getIdRol());

        return saved;
    }

}
