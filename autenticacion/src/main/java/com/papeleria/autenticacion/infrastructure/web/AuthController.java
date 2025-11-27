package com.papeleria.autenticacion.infrastructure.web;

import com.papeleria.autenticacion.application.usecase.LoginUseCase;
import com.papeleria.autenticacion.application.usecase.RegisterUseCase;
import com.papeleria.autenticacion.domain.model.Usuario;
import com.papeleria.autenticacion.infrastructure.adapter.UsuarioPostgresAdapter;
import com.papeleria.autenticacion.infrastructure.config.RecaptchaValidator;
import com.papeleria.autenticacion.infrastructure.security.JwtUtils;
import com.papeleria.autenticacion.infrastructure.web.dto.LoginRequest;
import com.papeleria.autenticacion.infrastructure.web.dto.RegisterRequest;
import com.papeleria.autenticacion.infrastructure.web.dto.RegisterResponse;

import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "🔐 Autenticación", description = "Endpoints para login, registro y validación de JWT")
public class AuthController {

    private final LoginUseCase loginUseCase;
    private final RegisterUseCase registerUseCase;
    private final RecaptchaValidator recaptchaValidator;
    private final JwtUtils jwtUtils;
    private final UsuarioPostgresAdapter usuarioAdapter;

    public AuthController(LoginUseCase loginUseCase,
                          RegisterUseCase registerUseCase,
                          RecaptchaValidator recaptchaValidator,
                          JwtUtils jwtUtils,
                          UsuarioPostgresAdapter usuarioAdapter) {
        this.loginUseCase = loginUseCase;
        this.registerUseCase = registerUseCase;
        this.recaptchaValidator = recaptchaValidator;
        this.jwtUtils = jwtUtils;
        this.usuarioAdapter = usuarioAdapter;
    }

    // ------------------- LOGIN -------------------
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        System.out.println("🔐 [AuthController] Iniciando login para " + request.getEmail());

        try {
            // 1️⃣ Validar credenciales contra Supabase
            loginUseCase.execute(request.getEmail(), request.getPassword());
            System.out.println("✅ [AuthController] Credenciales válidas en Supabase.");

            // 2️⃣ Obtener rol e ID de usuario desde QA-Usuarios
            int idRol = usuarioAdapter.getRolByEmail(request.getEmail()).orElse(2);
            int idUsuario = usuarioAdapter.getIdUsuarioByEmail(request.getEmail()).orElse(0);
            String roleName = (idRol == 1) ? "ADMIN" : "CLIENTE";

            // 3️⃣ Crear claims personalizados
            Map<String, Object> claims = Map.of(
                    "rol", roleName,
                    "email", request.getEmail(),
                    "idUsuario", idUsuario
            );

            // 4️⃣ Generar token local con claims
            String token = jwtUtils.generateJwtToken(request.getEmail(), claims);
            System.out.printf("✅ [AuthController] Token generado con rol: %s, idUsuario: %d%n", roleName, idUsuario);

            // 5️⃣ Respuesta al frontend
            return ResponseEntity.ok(Map.of(
                    "token", token,
                    "rol", roleName,
                    "email", request.getEmail(),
                    "idUsuario", idUsuario
            ));

        } catch (RuntimeException e) {
            System.err.println("❌ [AuthController] Error durante login: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // ------------------- REGISTER -------------------
    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(@RequestBody RegisterRequest request) {
        System.out.println("🟩 [AuthController] ➜ POST /register recibido");

        // 1️⃣ Validar reCAPTCHA
        if (!recaptchaValidator.validateToken(request.getRecaptchaToken())) {
            return ResponseEntity.badRequest()
                    .body(new RegisterResponse("Captcha inválido o expirado"));
        }

        try {
            // 2️⃣ Validaciones básicas
            if (request.getEmail() == null || request.getEmail().isBlank())
                return ResponseEntity.badRequest()
                        .body(new RegisterResponse("El correo electrónico es obligatorio"));
            if (request.getPassword() == null || request.getPassword().isBlank())
                return ResponseEntity.badRequest()
                        .body(new RegisterResponse("La contraseña es obligatoria"));
            if (request.getPassword().length() < 6)
                return ResponseEntity.badRequest()
                        .body(new RegisterResponse("La contraseña debe tener al menos 6 caracteres"));
            if (request.getNombre() == null || request.getNombre().isBlank())
                return ResponseEntity.badRequest()
                        .body(new RegisterResponse("El nombre es obligatorio"));

            // 3️⃣ Verificar si ya existe el correo
            if (registerUseCase.existsByEmail(request.getEmail())) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(new RegisterResponse("Ya existe un usuario con este correo"));
            }

            // 4️⃣ Crear usuario local
            Usuario usuario = new Usuario(
                    request.getEmail(),
                    request.getPassword(),
                    request.getNombre(),
                    "CLIENTE"
            );

            registerUseCase.execute(usuario);
            System.out.println("✅ Usuario registrado correctamente: " + request.getEmail());

            return ResponseEntity.ok(
                    new RegisterResponse("Usuario registrado correctamente. 📧 Revisa tu correo para activarlo."));

        } catch (Exception e) {
            System.err.println("❌ [AuthController] Error al registrar usuario: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new RegisterResponse("Error al registrar usuario. Detalle: " + e.getMessage()));
        }
    }

    // ------------------- VALIDATE JWT -------------------
    @GetMapping("/validate")
    public ResponseEntity<?> validate(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.badRequest().body(Map.of("error", "Falta el header Authorization"));
        }

        boolean isValid = loginUseCase.validateToken(authHeader.substring(7));
        return isValid
                ? ResponseEntity.ok(Map.of("valid", true))
                : ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("valid", false));
    }
}
