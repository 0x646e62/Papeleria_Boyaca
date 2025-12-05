package com.papeleria.usuarios.application.usecase;

import com.papeleria.usuarios.domain.model.Usuario;
import com.papeleria.usuarios.domain.ports.UsuarioRepository;
import com.papeleria.usuarios.infrastructure.supabase.SupabaseAuthService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Slf4j
public class CreateUsuarioUseCase {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final SupabaseAuthService supabaseAuthService;

    public CreateUsuarioUseCase(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            SupabaseAuthService supabaseAuthService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.supabaseAuthService = supabaseAuthService;
    }

    @Transactional
    public Usuario execute(Usuario usuario) {
        log.info("📤 Creando usuario en Supabase: email={}, nombre={}", usuario.getEmail(), usuario.getNombre());

        // 🔹 Crear usuario en Supabase y obtener directamente el id
        String supabaseId = supabaseAuthService.createUser(
                usuario.getEmail(),
                usuario.getContrasena(),
                usuario.getNombre());

        usuario.setSupabaseId(supabaseId);
        log.info("✅ Usuario creado en Supabase con id={}", supabaseId);

        // 🔹 Cifrar contraseña para tu tabla local
        String encryptedPassword = passwordEncoder.encode(usuario.getContrasena());
        usuario.changePassword(encryptedPassword);
        log.debug("🔒 Contraseña cifrada para almacenamiento local");

        // 🔹 Asignar rol por defecto si no viene definido
        if (usuario.getIdRol() == null) {
            usuario.setIdRol(2L); // CLIENTE por defecto
            log.debug("👤 Rol asignado por defecto: CLIENTE (idRol=2)");
        }

        // 🔹 Guardar usuario en tu tabla local
        Usuario saved = usuarioRepository.save(usuario);
        log.info("💾 Usuario guardado en base local con id={}, rol={}", saved.getId(), saved.getIdRol());

        return saved;
    }
}