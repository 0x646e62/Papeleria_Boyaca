package com.papeleria.autenticacion.infrastructure.web.dto;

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
public class LoginResponse {
    private String token;
}
