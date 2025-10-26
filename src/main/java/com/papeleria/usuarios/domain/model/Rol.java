package com.papeleria.usuarios.domain.model;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Representación de dominio del rol asociado a un usuario.
 * No depende de JPA ni de ninguna librería externa.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Rol {
    private Long id;
    private String name;
}
