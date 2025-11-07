package com.papeleria.autenticacion.infrastructure.web;

import com.papeleria.autenticacion.application.usecase.LoginUseCase;
import com.papeleria.autenticacion.application.usecase.RegisterUseCase;
import com.papeleria.autenticacion.domain.model.Usuario;
import com.papeleria.autenticacion.infrastructure.web.dto.LoginRequest;
import com.papeleria.autenticacion.infrastructure.web.dto.LoginResponse;
import com.papeleria.autenticacion.infrastructure.web.dto.RegisterRequest;
import com.papeleria.autenticacion.infrastructure.web.dto.RegisterResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final LoginUseCase loginUseCase;
    private final RegisterUseCase registerUseCase;

    public AuthController(LoginUseCase loginUseCase, RegisterUseCase registerUseCase) {
        this.loginUseCase = loginUseCase;
        this.registerUseCase = registerUseCase;
    }

    // =========================================================
    // 🔐 LOGIN → genera y devuelve un JWT válido al cliente
    // =========================================================
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        if (request.getEmail() == null || request.getPassword() == null) {
            return ResponseEntity.badRequest().body(new LoginResponse("Debe ingresar email y contraseña."));
        }

        try {
            String token = loginUseCase.execute(request.getEmail(), request.getPassword());
            return ResponseEntity.ok(new LoginResponse(token));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(new LoginResponse("Credenciales inválidas"));
        }
    }

    // =========================================================
    // 🧩 REGISTER → crea usuario en Supabase + sincroniza localmente
    // =========================================================
    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(@RequestBody RegisterRequest request) {
        // Validación de formato del correo
        if (request.getEmail() == null || !request.getEmail().matches("^[\\w._%+-]+@[\\w.-]+\\.[a-zA-Z]{2,}$")) {
            return ResponseEntity.badRequest().body(new RegisterResponse("Correo inválido"));
        }

        // Validación de longitud de contraseña
        if (request.getPassword() == null || request.getPassword().length() < 6) {
            return ResponseEntity.badRequest().body(new RegisterResponse("La contraseña debe tener al menos 6 caracteres"));
        }

        // Fijar el rol automáticamente como CLIENTE
        Usuario usuario = new Usuario(request.getEmail(), request.getPassword(), request.getNombre(), "CLIENTE");

        registerUseCase.execute(usuario);
        return ResponseEntity.ok(new RegisterResponse("Usuario registrado correctamente"));
    }

    // =========================================================
    // 🔍 VALIDATE → valida la validez del token JWT (local o Supabase)
    // =========================================================
    @GetMapping("/validate")
    public ResponseEntity<?> validate(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.badRequest().body("{\"error\":\"Falta el header Authorization\"}");
        }

        String token = authHeader.substring(7);
        boolean isValid = loginUseCase.validateToken(token);

        if (isValid) {
            return ResponseEntity.ok("{\"valid\": true}");
        } else {
            return ResponseEntity.status(401).body("{\"valid\": false}");
        }
    }
}
