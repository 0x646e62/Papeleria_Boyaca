package com.papeleria.autenticacion.application.usecase;

import com.papeleria.autenticacion.domain.ports.AuthRepository;
import com.papeleria.autenticacion.infrastructure.adapter.UsuarioPostgresAdapter;
import com.papeleria.autenticacion.infrastructure.security.JwtUtils;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@Slf4j
public class LoginUseCase {

    private final AuthRepository authRepository;
    private final JwtUtils jwtUtils;
    private final UsuarioPostgresAdapter usuarioPostgresAdapter;

    public LoginUseCase(AuthRepository authRepository,
            JwtUtils jwtUtils,
            UsuarioPostgresAdapter usuarioPostgresAdapter) {
        this.authRepository = authRepository;
        this.jwtUtils = jwtUtils;
        this.usuarioPostgresAdapter = usuarioPostgresAdapter;
    }

    public String execute(String email, String password) {

        log.info("🔐 Intento de login: {}", email);

        // 🔹 Validar contra Supabase
        var loginResult = authRepository.login(email, password);

        if (loginResult.isEmpty()) {
            log.warn("❌ Credenciales inválidas para {}", email);
            throw new RuntimeException("Credenciales inválidas");
        }

        Long idUsuario = usuarioPostgresAdapter.getIdUsuarioByEmail(email)
                .map(Integer::longValue)
                .orElseThrow(() -> new RuntimeException("Usuario no sincronizado en el sistema"));

        Long idRol = usuarioPostgresAdapter.getRolByEmail(email)
                .map(Integer::longValue)
                .orElse(2L);

        String nombreRol = idRol == 1 ? "ADMIN" : "CLIENTE";

        // 🔹 Crear claims del JWT
        Map<String, Object> claims = new HashMap<>();
        claims.put("idUsuario", idUsuario);
        claims.put("rol", nombreRol);
        claims.put("email", email);

        String token = jwtUtils.generateJwtToken(email, claims);

        log.info("✅ Login exitoso: {} (rol: {})", email, nombreRol);

        return token;
    }

    public boolean validateToken(String token) {
        try {
            jwtUtils.validateJwtToken(token);
            return true;
        } catch (Exception e) {
            log.warn("⚠️ Token inválido");
            return false;
        }
    }
}