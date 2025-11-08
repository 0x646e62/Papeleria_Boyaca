package com.papeleria.autenticacion.infrastructure.web;

import com.papeleria.autenticacion.application.usecase.LoginUseCase;
import com.papeleria.autenticacion.application.usecase.RegisterUseCase;
import com.papeleria.autenticacion.domain.model.Usuario;
import com.papeleria.autenticacion.infrastructure.config.RecaptchaValidator;
import com.papeleria.autenticacion.infrastructure.web.dto.LoginRequest;
import com.papeleria.autenticacion.infrastructure.web.dto.LoginResponse;
import com.papeleria.autenticacion.infrastructure.web.dto.RegisterRequest;
import com.papeleria.autenticacion.infrastructure.web.dto.RegisterResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "🔐 Autenticación", description = "Endpoints para registro, login y validación de tokens JWT")
public class AuthController {

    private final LoginUseCase loginUseCase;
    private final RegisterUseCase registerUseCase;
    private final RecaptchaValidator recaptchaValidator;

    public AuthController(LoginUseCase loginUseCase, RegisterUseCase registerUseCase, RecaptchaValidator recaptchaValidator) {
        this.loginUseCase = loginUseCase;
        this.registerUseCase = registerUseCase;
        this.recaptchaValidator = recaptchaValidator;
    }

    // =========================================================
    // 🔐 LOGIN → genera y devuelve un JWT válido al cliente
    // =========================================================
    @PostMapping("/login")
    @Operation(
        summary = "Iniciar sesión (con reCAPTCHA)",
        description = "Autentica un usuario validando su token de captcha y devuelve un JWT válido",
        security = {}
    )
    @ApiResponses(value = {
        @ApiResponse(
            responseCode = "200",
            description = "Login exitoso - Token JWT generado",
            content = @Content(
                mediaType = "application/json",
                schema = @Schema(implementation = LoginResponse.class),
                examples = @ExampleObject(value = "{\"token\": \"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...\"}")
            )
        ),
        @ApiResponse(
            responseCode = "400",
            description = "Captcha inválido o datos incompletos",
            content = @Content(
                mediaType = "application/json",
                examples = @ExampleObject(value = "{\"error\": \"Captcha inválido o expirado\"}")
            )
        ),
        @ApiResponse(
            responseCode = "401",
            description = "Credenciales inválidas",
            content = @Content(
                mediaType = "application/json",
                examples = @ExampleObject(value = "{\"error\": \"Credenciales inválidas\"}")
            )
        )
    })
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {

        // Validaciones básicas
        if (request.getEmail() == null || request.getPassword() == null) {
            return ResponseEntity.badRequest().body(new LoginResponse("Debe ingresar email y contraseña."));
        }

        // ✅ Validar el token del captcha
        boolean captchaValido = recaptchaValidator.validateToken(request.getRecaptchaToken());
        if (!captchaValido) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new LoginResponse("Captcha inválido o expirado."));
        }

        try {
            String token = loginUseCase.execute(request.getEmail(), request.getPassword());
            return ResponseEntity.ok(new LoginResponse(token));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new LoginResponse("Credenciales inválidas"));
        }
    }

    // =========================================================
    // 🧩 REGISTER → crea usuario y valida reCAPTCHA
    // =========================================================
    @PostMapping("/register")
    @Operation(
        summary = "Registrar nuevo usuario (con reCAPTCHA)",
        description = "Crea un nuevo usuario en Supabase Auth y sincroniza con la base de datos local.",
        security = {}
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Usuario registrado exitosamente"),
        @ApiResponse(responseCode = "400", description = "Captcha inválido o datos incorrectos")
    })
    public ResponseEntity<RegisterResponse> register(@RequestBody RegisterRequest request) {

        if (!recaptchaValidator.validateToken(request.getRecaptchaToken())) {
            return ResponseEntity.badRequest().body(new RegisterResponse("Captcha inválido o expirado."));
        }

        if (request.getEmail() == null || !request.getEmail().matches("^[\\w._%+-]+@[\\w.-]+\\.[a-zA-Z]{2,}$")) {
            return ResponseEntity.badRequest().body(new RegisterResponse("Correo inválido"));
        }

        if (request.getPassword() == null || request.getPassword().length() < 6) {
            return ResponseEntity.badRequest().body(new RegisterResponse("La contraseña debe tener al menos 6 caracteres"));
        }

        Usuario usuario = new Usuario(request.getEmail(), request.getPassword(), request.getNombre(), "CLIENTE");
        registerUseCase.execute(usuario);
        return ResponseEntity.ok(new RegisterResponse("Usuario registrado correctamente"));
    }

    // =========================================================
    // 🔍 VALIDATE → valida la validez del token JWT
    // =========================================================
    @GetMapping("/validate")
    @Operation(
        summary = "Validar token JWT",
        description = "Verifica si un token JWT es válido y no ha expirado.",
        security = @SecurityRequirement(name = "Bearer Authentication")
    )
    public ResponseEntity<?> validate(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.badRequest().body("{\"error\":\"Falta el header Authorization\"}");
        }

        String token = authHeader.substring(7);
        boolean isValid = loginUseCase.validateToken(token);

        if (isValid) {
            return ResponseEntity.ok("{\"valid\": true}");
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("{\"valid\": false}");
        }
    }
}
