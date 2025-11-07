package com.papeleria.autenticacion.application.usecase;

import com.papeleria.autenticacion.domain.model.Usuario;
import com.papeleria.autenticacion.infrastructure.adapter.SupabaseAuthAdapter;
import com.papeleria.autenticacion.infrastructure.adapter.UsuarioPostgresAdapter;
import org.springframework.stereotype.Service;

@Service
public class RegisterUseCase {

    private final SupabaseAuthAdapter supabaseAdapter;
    private final UsuarioPostgresAdapter usuarioPostgresAdapter;

    public RegisterUseCase(SupabaseAuthAdapter supabaseAdapter,
                           UsuarioPostgresAdapter usuarioPostgresAdapter) {
        this.supabaseAdapter = supabaseAdapter;
        this.usuarioPostgresAdapter = usuarioPostgresAdapter;
    }

    public void execute(Usuario usuario) {
        System.out.println("🟢 [AUTH] Iniciando registro de usuario...");
        System.out.printf("   Nombre: %s | Email: %s | Rol: %s%n",
                usuario.getNombre(), usuario.getEmail(), usuario.getRol());

        try {
            // Paso 1️⃣: Registrar en Supabase
            var result = supabaseAdapter.register(usuario);

            if (result.isEmpty()) {
                System.out.println("❌ [AUTH] Error: Supabase no creó el usuario.");
                return;
            }

            System.out.println("✅ [AUTH] Usuario creado o existente en Supabase.");

            // Paso 2️⃣: Registrar en Usuarios (solo si no falla)
            usuarioPostgresAdapter.registerUsuario(usuario);
            System.out.println("✅ [DB] Usuario sincronizado con usuarios_service.usuarios");

        } catch (Exception e) {
            System.err.printf("⚠️ [AUTH] Error general en registro de '%s': %s%n",
                    usuario.getEmail(), e.getMessage());
        }
    }
}
