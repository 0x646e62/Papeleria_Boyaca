package com.papeleria.autenticacion.application.usecase;

import com.papeleria.autenticacion.domain.ports.AuthRepository;
import com.papeleria.autenticacion.infrastructure.adapter.UsuarioPostgresAdapter;
import com.papeleria.autenticacion.infrastructure.security.JwtUtils;
import com.papeleria.autenticacion.infrastructure.web.dto.LoginResponse;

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

    public LoginResponse execute(String email, String password) {

        log.info("🔐 Intento de login: {}", email);

        // 🔹 Validar contra Supabase
        var loginResult = authRepository.login(email, password);

        if (loginResult.isEmpty()) {
            log.warn("❌ Credenciales inválidas para {}", email);
            throw new RuntimeException("Credenciales inválidas");
        }

        // 🔹 Extraer supabaseToken de la respuesta
        String supabaseToken = null;
        try {
            org.json.JSONObject json = new org.json.JSONObject(loginResult.get());
            supabaseToken = json.optString("access_token", null);
        } catch (Exception e) {
            log.warn("⚠️ No se pudo extraer supabaseToken");
        }

        Long idUsuario = usuarioPostgresAdapter.getIdUsuarioByEmail(email)
                .map(Integer::longValue)
                .orElseThrow(() -> new RuntimeException("Usuario no sincronizado en el sistema"));

        Long idRol = usuarioPostgresAdapter.getRolByEmail(email)
                .map(Integer::longValue)
                .orElse(2L);

        String nombreRol = idRol == 1 ? "ADMIN" : "CLIENTE";

        Map<String, Object> claims = new HashMap<>();
        claims.put("idUsuario", idUsuario);
        claims.put("rol", nombreRol);
        claims.put("email", email);

        String token = jwtUtils.generateJwtToken(email, claims);

        log.info("✅ Login exitoso: {} (rol: {})", email, nombreRol);

        return new LoginResponse(token, supabaseToken); // 👈 ahora devuelve ambos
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