package com.papeleria.autenticacion.infrastructure.web.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 🔐 Respuesta del endpoint /login
 * Incluye el token JWT o un mensaje de error.
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "Respuesta de inicio de sesión exitoso")
public class LoginResponse {
    
    @Schema(description = "Token JWT para autenticación", example = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...")
    private String token;

    @Schema(description = "Token JWT de Supabase para operaciones directas", example = "eyJhbGciOiJIUzI1NiJ9...")
    private String supabaseToken;
}
