package com.papeleria.autenticacion.infrastructure.web;

import com.papeleria.autenticacion.application.usecase.LoginUseCase;
import com.papeleria.autenticacion.application.usecase.RegisterUseCase;
import com.papeleria.autenticacion.domain.model.Usuario;
import com.papeleria.autenticacion.infrastructure.config.RecaptchaValidator;
import com.papeleria.autenticacion.infrastructure.web.dto.LoginRequest;
import com.papeleria.autenticacion.infrastructure.web.dto.LoginResponse;
import com.papeleria.autenticacion.infrastructure.web.dto.RegisterRequest;
import com.papeleria.autenticacion.infrastructure.web.dto.RegisterResponse;

import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "🔐 Autenticación", description = "Endpoints para login, registro y validación de JWT")
@Slf4j
public class AuthController {

    private final LoginUseCase loginUseCase;
    private final RegisterUseCase registerUseCase;
    private final RecaptchaValidator recaptchaValidator;

    public AuthController(LoginUseCase loginUseCase,
            RegisterUseCase registerUseCase,
            RecaptchaValidator recaptchaValidator) {
        this.loginUseCase = loginUseCase;
        this.registerUseCase = registerUseCase;
        this.recaptchaValidator = recaptchaValidator;
    }

    // =========================
    // 🔐 LOGIN
    // =========================
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {

        log.info("🔐 Intento de login: {}", request.getEmail());

        // ✅ Validar reCAPTCHA
        if (!recaptchaValidator.validateToken(request.getRecaptchaToken())) {
            return ResponseEntity.badRequest()
                    .body("Captcha inválido o expirado");
        }

        try {
            // 🔥 TODA la lógica está en el use case
            String token = loginUseCase.execute(
                    request.getEmail(),
                    request.getPassword());

            log.info("✅ Login exitoso: {}", request.getEmail());

            return ResponseEntity.ok(new LoginResponse(token));

        } catch (RuntimeException e) {
            log.warn("❌ Error en login: {}", e.getMessage());

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(e.getMessage());
        }
    }

    // =========================
    // 📝 REGISTER
    // =========================
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {

        log.info("🟢 Registro de usuario: {}", request.getEmail());

        // ✅ Validar reCAPTCHA
        if (!recaptchaValidator.validateToken(request.getRecaptchaToken())) {
            return ResponseEntity.badRequest()
                    .body(new RegisterResponse("Captcha inválido o expirado"));
        }

        try {
            // 🔹 Validaciones básicas
            if (request.getEmail() == null || request.getEmail().isBlank())
                return ResponseEntity.badRequest()
                        .body(new RegisterResponse("Email obligatorio"));

            if (request.getPassword() == null || request.getPassword().isBlank())
                return ResponseEntity.badRequest()
                        .body(new RegisterResponse("Contraseña obligatoria"));

            if (request.getPassword().length() < 6)
                return ResponseEntity.badRequest()
                        .body(new RegisterResponse("Mínimo 6 caracteres"));

            if (request.getNombre() == null || request.getNombre().isBlank())
                return ResponseEntity.badRequest()
                        .body(new RegisterResponse("Nombre obligatorio"));

            // 🔹 Mapear DTO → Dominio
            Usuario usuario = new Usuario(
                    request.getEmail(),
                    request.getPassword(),
                    request.getNombre(),
                    "CLIENTE",
                    null // supabaseId se llena en RegisterUseCase después de registrar en Supabase
            );

            // 🔥 Lógica delegada
            registerUseCase.execute(usuario);

            log.info("🎉 Usuario registrado: {}", request.getEmail());

            return ResponseEntity.ok(
                    new RegisterResponse("Usuario registrado correctamente"));

        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(new RegisterResponse(e.getMessage()));

        } catch (Exception e) {
            log.error("❌ Error en registro: {}", e.getMessage());

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new RegisterResponse("Error interno"));
        }
    }

    // =========================
    // 🔍 VALIDAR TOKEN
    // =========================
    @GetMapping("/validate")
    public ResponseEntity<?> validate(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.badRequest()
                    .body("Falta header Authorization");
        }

        boolean isValid = loginUseCase.validateToken(authHeader.substring(7));

        return isValid
                ? ResponseEntity.ok().body("Token válido")
                : ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Token inválido");
    }
}