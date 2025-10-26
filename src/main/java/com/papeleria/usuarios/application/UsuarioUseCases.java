package com.papeleria.usuarios.application;

import com.papeleria.usuarios.domain.model.Usuario;
import java.util.List;

public interface UsuarioUseCases {
    Usuario create(String nombre, String email, String contrasena, Long idRol);
    Usuario update(Long id, String nombre, String email, String contrasena, Long idRol, boolean activo);
    Usuario get(Long id);
    List<Usuario> list();
    void delete(Long id);
}
