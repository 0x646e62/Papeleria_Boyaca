package com.papeleria.autenticacion.domain.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class Usuario {
    private String email;
    private String password;
    private String nombre;
    private String rol;
    private String supabaseId;
    private Long idRol;  
}
