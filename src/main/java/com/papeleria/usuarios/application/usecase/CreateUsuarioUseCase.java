package com.papeleria.usuarios.application.usecase;

import com.papeleria.usuarios.domain.model.Usuario;
import com.papeleria.usuarios.domain.ports.UsuarioRepository;
import com.papeleria.usuarios.infrastructure.service.EmailService;
import com.papeleria.usuarios.infrastructure.supabase.SupabaseAuthService;
import com.papeleria.usuarios.infrastructure.supabase.SupabaseEmailExistsException;

import lombok.extern.slf4j.Slf4j;

import java.util.concurrent.CompletableFuture;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Slf4j
public class CreateUsuarioUseCase {

    private final EmailService emailService;

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final SupabaseAuthService supabaseAuthService;

    public CreateUsuarioUseCase(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            SupabaseAuthService supabaseAuthService, EmailService emailService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.supabaseAuthService = supabaseAuthService;
        this.emailService = emailService;
    }

    @Transactional
    public Usuario execute(Usuario usuario) {
        log.info("📤 Creando usuario en Supabase: email={}, nombre={}", usuario.getEmail(), usuario.getNombre());

        try {
            // 🔹 Crear usuario en Supabase y obtener directamente el id
            String supabaseId = supabaseAuthService.createUser(
                    usuario.getEmail(),
                    usuario.getContrasena(),
                    usuario.getNombre());
            usuario.setSupabaseId(supabaseId);
            log.info("✅ Usuario creado en Supabase con id={}", supabaseId);

        } catch (SupabaseEmailExistsException e) {
            log.warn("⚠️ Usuario ya existe en Supabase, sincronizando local...");
            usuario.setSupabaseId(e.getExistingSupabaseId());
        }

        // 🔹 Cifrar contraseña para tu tabla local
        usuario.changePassword(passwordEncoder.encode(usuario.getContrasena()));
        log.debug("🔒 Contraseña cifrada para almacenamiento local");

        // 🔹 Asignar rol por defecto si no viene definido
        if (usuario.getIdRol() == null) {
            usuario.setIdRol(2L); // CLIENTE por defecto
            log.debug("👤 Rol asignado por defecto: CLIENTE (idRol=2)");
        }

        // 🔹 Guardar usuario en tu tabla local
        Usuario saved = usuarioRepository.save(usuario);
        log.info("💾 Usuario guardado en base local con id={}, rol={}", saved.getId(), saved.getIdRol());

        // 📧 Enviar correo de bienvenida
        // 📧 Enviar correo en paralelo
        CompletableFuture.runAsync(() -> {
            try {
                emailService.sendWelcomeEmail(saved.getEmail(), saved.getNombre());
                log.info("📨 Correo de bienvenida enviado en segundo plano a {}", saved.getEmail());
            } catch (Exception e) {
                log.error("⚠️ Error enviando correo de bienvenida a {}", saved.getEmail(), e);
            }
        });

        return saved;
    }

}