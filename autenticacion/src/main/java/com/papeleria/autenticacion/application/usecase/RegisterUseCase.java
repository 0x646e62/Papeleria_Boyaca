package com.papeleria.autenticacion.application.usecase;

import com.papeleria.autenticacion.domain.model.Usuario;
import com.papeleria.autenticacion.infrastructure.adapter.SupabaseAuthAdapter;
import com.papeleria.autenticacion.infrastructure.adapter.UsuarioPostgresAdapter;
import org.springframework.stereotype.Service;

@Service
public class RegisterUseCase {

    private final SupabaseAuthAdapter supabaseAdapter;
    private final UsuarioPostgresAdapter usuarioPostgresAdapter;

    public RegisterUseCase(
            SupabaseAuthAdapter supabaseAdapter,
            UsuarioPostgresAdapter usuarioPostgresAdapter) {
        this.supabaseAdapter = supabaseAdapter;
        this.usuarioPostgresAdapter = usuarioPostgresAdapter;
    }

    /**
     * Registra un nuevo usuario en Supabase y en la base de datos interna.
     */
    public void execute(Usuario usuario) {
        System.out.println("🟢 [AUTH] Iniciando registro de usuario...");
        System.out.printf("   Nombre: %s | Email: %s | Rol: %s%n",
                usuario.getNombre(), usuario.getEmail(), usuario.getRol());

        // ✅ Validaciones básicas del dominio
        if (usuario.getEmail() == null || usuario.getEmail().trim().isEmpty())
            throw new IllegalArgumentException("El correo electrónico es obligatorio");
        if (usuario.getPassword() == null || usuario.getPassword().trim().isEmpty())
            throw new IllegalArgumentException("La contraseña es obligatoria");
        if (usuario.getPassword().length() < 6)
            throw new IllegalArgumentException("La contraseña debe tener al menos 6 caracteres");
        if (usuario.getNombre() == null || usuario.getNombre().trim().isEmpty())
            throw new IllegalArgumentException("El nombre es obligatorio");

        try {
            // 🔍 Verificar si ya existe en el microservicio de usuarios
            boolean exists = usuarioPostgresAdapter.existsByEmail(usuario.getEmail());
            if (exists) {
                throw new IllegalStateException("Ya existe un usuario con este correo");
            }

            // 🧩 Registrar en Supabase
            var result = supabaseAdapter.register(usuario);

            if (result.isEmpty()) {
                throw new RuntimeException("Error al registrar en Supabase (respuesta vacía)");
            }

            System.out.println("✅ [AUTH] Usuario creado en Supabase con éxito.");

            // 💾 Registrar en Postgres (solo si Supabase fue exitoso)
            usuarioPostgresAdapter.registerUsuario(usuario);
            System.out.println("✅ [DB] Usuario sincronizado con usuarios_service.usuarios");

            // 🎯 Confirmación final
            System.out.println("🎉 [REGISTER COMPLETE] Usuario registrado sin bloqueo: " + usuario.getEmail());

        } catch (IllegalArgumentException | IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            System.err.printf("⚠️ [AUTH] Error general en registro de '%s': %s%n",
                    usuario.getEmail(), e.getMessage());
            throw new RuntimeException("Error interno durante el registro del usuario");
        }
    }

    public boolean existsByEmail(String email) {
        return usuarioPostgresAdapter.existsByEmail(email);
    }
}
