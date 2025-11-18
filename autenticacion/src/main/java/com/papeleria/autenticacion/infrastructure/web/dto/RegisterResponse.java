package com.papeleria.autenticacion.infrastructure.web.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
@Schema(description = "Respuesta de registro de usuario")
public class RegisterResponse {
    
    @Schema(description = "Mensaje de confirmación del registro", example = "Usuario registrado exitosamente")
    private String message;
}
