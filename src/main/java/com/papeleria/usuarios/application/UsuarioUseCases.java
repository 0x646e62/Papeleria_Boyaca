package com.papeleria.usuarios.application;

import com.papeleria.usuarios.domain.model.Usuario;
import java.util.List;

public interface UsuarioUseCases {
    /**
     * Crear un nuevo usuario con rol explícito.
     * @param nombre Nombre del usuario
     * @param email Correo electrónico
     * @param contrasena Contraseña en texto plano (se cifra en el use case)
     * @param idRol Rol asignado (ej. 1=ADMIN, 2=CLIENTE)
     */
    Usuario create(String nombre, String email, String contrasena, Long idRol);

    /**
     * Actualizar un usuario existente.
     * @param id ID del usuario
     * @param nombre Nuevo nombre (opcional)
     * @param email Nuevo email (opcional, solo ADMIN)
     * @param contrasena Nueva contraseña (opcional)
     * @param activo Estado activo/inactivo (solo ADMIN)
     * @param nuevoIdRol Nuevo rol (solo ADMIN)
     * @param rolEjecutor Rol del usuario que ejecuta la acción (CLIENTE o ADMIN)
     */
    Usuario update(Long id, String nombre, String email, String contrasena, Boolean activo, Long nuevoIdRol, String rolEjecutor);

    Usuario get(Long id);

    Usuario getByEmail(String email);

    List<Usuario> list();

    void delete(Long id);
}
