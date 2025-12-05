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
    public Usuario execute(Long id, String nombre, String email, String contrasena, Boolean activo, Long nuevoIdRol, String rolEjecutor) {
        log.info("🔄 Actualizando usuario id={} por rolEjecutor={}", id, rolEjecutor);

        Usuario usuario = repository.findById(id)
                .orElseThrow(() -> {
                    log.warn("⚠️ Usuario no encontrado con id={}", id);
                    return new IllegalArgumentException("Usuario no encontrado con id " + id);
                });

        boolean emailChanged = false;
        boolean passwordChanged = false;
        String plainPasswordForSupabase = null;

        if ("CLIENTE".equalsIgnoreCase(rolEjecutor)) {
            if (nombre != null && !nombre.isBlank()) {
                usuario.rename(nombre);
                log.debug("✏️ Cliente cambió nombre a '{}'", nombre);
            }
            if (contrasena != null && !contrasena.isBlank()) {
                String encryptedPassword = passwordEncoder.encode(contrasena);
                usuario.changePassword(encryptedPassword);
                plainPasswordForSupabase = contrasena;
                passwordChanged = true;
                log.debug("🔒 Cliente cambió contraseña");
            }
        } else if ("ADMIN".equalsIgnoreCase(rolEjecutor)) {
            if (nombre != null && !nombre.isBlank()) {
                usuario.rename(nombre);
                log.debug("✏️ Admin cambió nombre a '{}'", nombre);
            }
            if (email != null && !email.isBlank()) {
                usuario.changeEmail(email);
                emailChanged = true;
                log.debug("📧 Admin cambió email a '{}'", email);
            }
            if (contrasena != null && !contrasena.isBlank()) {
                String encryptedPassword = passwordEncoder.encode(contrasena);
                usuario.changePassword(encryptedPassword);
                plainPasswordForSupabase = contrasena;
                passwordChanged = true;
                log.debug("🔒 Admin cambió contraseña");
            }
            if (activo != null) {
                if (activo) {
                    usuario.activate();
                    log.debug("✅ Admin activó usuario");
                } else {
                    usuario.deactivate();
                    log.debug("🚫 Admin desactivó usuario");
                }
            }
            if (nuevoIdRol != null && !nuevoIdRol.equals(usuario.getIdRol())) {
                usuario.setIdRol(nuevoIdRol);
                log.debug("🔄 Admin cambió rol a idRol={}", nuevoIdRol);
            }
        }

        // 🔹 Sincronizar con Supabase si cambió email o contraseña
        if ((emailChanged || passwordChanged) && usuario.getSupabaseId() != null) {
            log.info("📤 Sincronizando cambios con Supabase: supabaseId={}, emailChanged={}, passwordChanged={}",
                    usuario.getSupabaseId(), emailChanged, passwordChanged);
            try {
                supabaseAuthService.updateUser(
                        usuario.getSupabaseId(),
                        usuario.getEmail(),
                        plainPasswordForSupabase
                );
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
