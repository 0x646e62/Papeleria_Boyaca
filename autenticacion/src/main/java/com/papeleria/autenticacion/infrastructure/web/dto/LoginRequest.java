package com.papeleria.autenticacion.infrastructure.web.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

@Data
@Schema(description = "Solicitud de inicio de sesión")
public class LoginRequest {
    
    @Schema(description = "Correo electrónico del usuario", example = "usuario@ejemplo.com", required = true)
    private String email;
    
    @Schema(description = "Contraseña del usuario", example = "MiPassword123!", required = true)
    private String password;

    @Schema(description = "Token de verificación reCAPTCHA", example = "03AFcWeA8...", required = true)
    private String recaptchaToken;
}
