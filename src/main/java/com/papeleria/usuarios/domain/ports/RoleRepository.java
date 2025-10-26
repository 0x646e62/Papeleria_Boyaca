package com.papeleria.usuarios.domain.ports;

import com.papeleria.usuarios.domain.model.Rol;

import java.util.List;
import java.util.Optional;

/**
 * Puerto que define cómo el dominio interactúa con la fuente de datos de roles.
 */
public interface RoleRepository {

    Optional<Rol> findById(Long id);

    List<Rol> findAll();

    boolean existsByName(String name);
}
