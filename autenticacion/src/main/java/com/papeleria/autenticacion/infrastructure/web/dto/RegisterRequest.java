package com.papeleria.autenticacion.infrastructure.web.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

@Data
@Schema(description = "Solicitud de registro de nuevo usuario")
public class RegisterRequest {

    @Schema(description = "Correo electrónico del usuario", example = "nuevo@ejemplo.com", required = true)
    private String email;

    @Schema(description = "Nombre completo del usuario", example = "Juan Pérez", required = true)
    private String nombre;

    @Schema(description = "Contraseña del usuario (mínimo 6 caracteres)", example = "Password123!", required = true)
    private String password;

    @Schema(description = "Token de verificación reCAPTCHA", example = "03AFcWeA8...", required = true)
    private String recaptchaToken;

    @Schema(description = "ID del rol (1=ADMIN, 2=CLIENTE). Por defecto CLIENTE.", example = "2")
    private Long idRol;
}