package com.papeleria.usuarios.application;

import com.papeleria.usuarios.domain.model.Usuario;
import java.util.List;

public interface UsuarioUseCases {
    Usuario create(String nombre, String email, String contrasena);
    Usuario update(Long id, String nombre, String email, String contrasena, Boolean activo, String rol);
    Usuario get(Long id);
    Usuario getByEmail(String email);
    List<Usuario> list();
    void delete(Long id);
}
