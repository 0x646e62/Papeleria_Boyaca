package com.papeleria.usuarios.application.usecase;

import com.papeleria.usuarios.domain.model.Usuario;
import com.papeleria.usuarios.domain.ports.UsuarioRepository;
import com.papeleria.usuarios.infrastructure.supabase.SupabaseAuthService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class UpdateUsuarioUseCase {

    private final UsuarioRepository repository;
    private final SupabaseAuthService supabaseAuthService;

    public UpdateUsuarioUseCase(UsuarioRepository repository,
            SupabaseAuthService supabaseAuthService) {
        this.repository = repository;
        this.supabaseAuthService = supabaseAuthService;
    }

    public Usuario execute(
            Long id,
            String nombre,
            String email,
            Boolean activo,
            Long nuevoIdRol,
            String rolEjecutor) {

        log.info("🔄 Actualizando usuario id={} por rol={}", id, rolEjecutor);

        Usuario usuario = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con id " + id));

        boolean isAdmin = "ADMIN".equalsIgnoreCase(rolEjecutor);

        // 🔹 Estado original
        String oldNombre = usuario.getNombre();
        String oldEmail = usuario.getEmail();
        Boolean oldActivo = usuario.isActivo();

        // 🔹 CLIENTE → solo nombre
        if (!isAdmin) {

            if (nombre != null && !nombre.isBlank()) {
                usuario.rename(nombre);
            }

            // ❌ Bloquear cambios no permitidos
            if (email != null || activo != null || nuevoIdRol != null) {
                throw new RuntimeException("No tienes permisos para modificar estos campos");
            }

        } else {
            // 🔹 ADMIN → puede todo

            if (nombre != null && !nombre.isBlank()) {
                usuario.rename(nombre);
            }

            if (email != null && !email.isBlank()) {
                usuario.changeEmail(email);
            }

            if (activo != null) {
                if (activo)
                    usuario.activate();
                else
                    usuario.deactivate();
            }

            if (nuevoIdRol != null && !nuevoIdRol.equals(usuario.getIdRol())) {
                usuario.setIdRol(nuevoIdRol);
            }
        }

        // 🔥 Detectar cambios para Supabase
        boolean changedNombre = !usuario.getNombre().equals(oldNombre);
        boolean changedEmail = !usuario.getEmail().equals(oldEmail);
        boolean changedActivo = usuario.isActivo() != oldActivo;

        if (usuario.getSupabaseId() != null && (changedNombre || changedEmail || changedActivo)) {

            log.info("📤 Sincronizando con Supabase id={}", usuario.getSupabaseId());

            try {
                supabaseAuthService.updateUser(
                        usuario.getSupabaseId(),
                        changedEmail ? usuario.getEmail() : null,
                        null,
                        changedNombre ? usuario.getNombre() : null,
                        changedActivo ? usuario.isActivo() : null);

                log.info("✅ Supabase sincronizado");

            } catch (Exception e) {
                log.error("❌ Error sincronizando con Supabase", e);
                throw new RuntimeException("Error sincronizando usuario con Supabase");
            }
        }

        Usuario saved = repository.save(usuario);

        log.info("💾 Usuario actualizado en DB id={}", saved.getId());

        return saved;
    }
}