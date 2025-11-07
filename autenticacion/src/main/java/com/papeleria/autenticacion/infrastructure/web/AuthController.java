package com.papeleria.autenticacion.infrastructure.web;

import com.papeleria.autenticacion.application.usecase.LoginUseCase;
import com.papeleria.autenticacion.application.usecase.RegisterUseCase;
import com.papeleria.autenticacion.domain.model.Usuario;
import com.papeleria.autenticacion.infrastructure.web.dto.LoginRequest;
import com.papeleria.autenticacion.infrastructure.web.dto.LoginResponse;
import com.papeleria.autenticacion.infrastructure.web.dto.RegisterRequest;
import com.papeleria.autenticacion.infrastructure.web.dto.RegisterResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "🔐 Autenticación", description = "Endpoints para registro, login y validación de tokens JWT")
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
    @Operation(
        summary = "Iniciar sesión",
        description = "Autentica un usuario y devuelve un token JWT válido para acceso a los servicios",
        security = {} // Este endpoint NO requiere autenticación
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
            description = "Datos incompletos",
            content = @Content(
                mediaType = "application/json",
                examples = @ExampleObject(value = "{\"token\": \"Debe ingresar email y contraseña.\"}")
            )
        ),
        @ApiResponse(
            responseCode = "401",
            description = "Credenciales inválidas",
            content = @Content(
                mediaType = "application/json",
                examples = @ExampleObject(value = "{\"token\": \"Credenciales inválidas\"}")
            )
        )
    })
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
    @Operation(
        summary = "Registrar nuevo usuario",
        description = "Crea un nuevo usuario en Supabase Auth y sincroniza con la base de datos local. El rol se asigna automáticamente como CLIENTE.",
        security = {} // Este endpoint NO requiere autenticación
    )
    @ApiResponses(value = {
        @ApiResponse(
            responseCode = "200",
            description = "Usuario registrado exitosamente",
            content = @Content(
                mediaType = "application/json",
                schema = @Schema(implementation = RegisterResponse.class),
                examples = @ExampleObject(value = "{\"message\": \"Usuario registrado correctamente\"}")
            )
        ),
        @ApiResponse(
            responseCode = "400",
            description = "Datos inválidos (correo mal formado o contraseña muy corta)",
            content = @Content(
                mediaType = "application/json",
                examples = @ExampleObject(value = "{\"message\": \"La contraseña debe tener al menos 6 caracteres\"}")
            )
        )
    })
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
    @Operation(
        summary = "Validar token JWT",
        description = "Verifica si un token JWT es válido y no ha expirado. Se usa internamente por otros microservicios.",
        security = @SecurityRequirement(name = "Bearer Authentication") // Este endpoint SÍ requiere JWT
    )
    @ApiResponses(value = {
        @ApiResponse(
            responseCode = "200",
            description = "Token válido",
            content = @Content(
                mediaType = "application/json",
                examples = @ExampleObject(value = "{\"valid\": true}")
            )
        ),
        @ApiResponse(
            responseCode = "400",
            description = "Falta el header Authorization",
            content = @Content(
                mediaType = "application/json",
                examples = @ExampleObject(value = "{\"error\": \"Falta el header Authorization\"}")
            )
        ),
        @ApiResponse(
            responseCode = "401",
            description = "Token inválido o expirado",
            content = @Content(
                mediaType = "application/json",
                examples = @ExampleObject(value = "{\"valid\": false}")
            )
        )
    })
    public ResponseEntity<?> validate(
            @Parameter(description = "Token JWT en formato: Bearer {token}", required = true, example = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...")
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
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
