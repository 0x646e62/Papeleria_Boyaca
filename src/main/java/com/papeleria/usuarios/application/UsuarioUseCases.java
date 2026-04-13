package com.papeleria.usuarios.application;

import com.papeleria.usuarios.domain.model.Usuario;
import java.util.List;

public interface UsuarioUseCases {

    Usuario create(String nombre, String email, Long idRol, String supabaseId);

    Usuario update(Long id, String nombre, String email, Boolean activo, Long nuevoIdRol, String rolEjecutor);

    Usuario get(Long id);

    Usuario getByEmail(String email);

    List<Usuario> list();

    void delete(Long id);
}