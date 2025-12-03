package com.papeleria.autenticacion.application.usecase;

import com.papeleria.autenticacion.domain.ports.AuthRepository;
import com.papeleria.autenticacion.infrastructure.adapter.UsuarioPostgresAdapter;
import com.papeleria.autenticacion.infrastructure.security.JwtUtils;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class LoginUseCase {

    private final AuthRepository authRepository;
    private final JwtUtils jwtUtils;
    private final UsuarioPostgresAdapter usuarioPostgresAdapter;

    public LoginUseCase(AuthRepository authRepository, JwtUtils jwtUtils,
                       UsuarioPostgresAdapter usuarioPostgresAdapter) {
        this.authRepository = authRepository;
        this.jwtUtils = jwtUtils;
        this.usuarioPostgresAdapter = usuarioPostgresAdapter;
    }

    public String execute(String email, String password) {
        var loginResult = authRepository.login(email, password);

        if (loginResult.isEmpty()) {
            throw new RuntimeException("Credenciales inválidas");
        }

        Integer idUsuario = usuarioPostgresAdapter.getIdUsuarioByEmail(email)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado en el sistema"));

        Integer idRol = usuarioPostgresAdapter.getRolByEmail(email)
                .orElse(2);

        String nombreRol = idRol == 1 ? "ADMIN" : "CLIENTE";

        Map<String, Object> claims = new HashMap<>();
        claims.put("idUsuario", idUsuario);
        claims.put("rol", nombreRol);
        claims.put("email", email);

        return jwtUtils.generateJwtToken(email, claims);
    }

    public boolean validateToken(String token) {
        try {
            jwtUtils.validateJwtToken(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
