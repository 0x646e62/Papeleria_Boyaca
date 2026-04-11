package com.papeleria.usuarios.application;

import com.papeleria.usuarios.domain.model.Usuario;
import com.papeleria.usuarios.application.usecase.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UsuarioService implements UsuarioUseCases {

    private final CreateUsuarioUseCase createUseCase;
    private final UpdateUsuarioUseCase updateUseCase;
    private final GetUsuarioUseCase getUseCase;
    private final GetUsuarioByEmailUseCase getByEmailUseCase;
    private final ListUsuariosUseCase listUseCase;
    private final DeleteUsuarioUseCase deleteUseCase;

    public UsuarioService(CreateUsuarioUseCase createUseCase,
                          UpdateUsuarioUseCase updateUseCase,
                          GetUsuarioUseCase getUseCase,
                          GetUsuarioByEmailUseCase getByEmailUseCase,
                          ListUsuariosUseCase listUseCase,
                          DeleteUsuarioUseCase deleteUseCase) {
        this.createUseCase = createUseCase;
        this.updateUseCase = updateUseCase;
        this.getUseCase = getUseCase;
        this.getByEmailUseCase = getByEmailUseCase;
        this.listUseCase = listUseCase;
        this.deleteUseCase = deleteUseCase;
    }

    @Override
    public Usuario create(String nombre, String email, Long idRol) {
        Usuario nuevoUsuario = Usuario.create(nombre, email, idRol);
        return createUseCase.execute(nuevoUsuario);
    }

    @Override
    public Usuario update(Long id, String nombre, String email, Boolean activo, Long nuevoIdRol) {

        // 🔥 EXTRAER ROL DEL JWT (NO SE ENVÍA DESDE FRONTEND)
        String rolEjecutor = SecurityContextHolder.getContext()
                .getAuthentication()
                .getAuthorities()
                .stream()
                .findFirst()
                .map(a -> a.getAuthority().replace("ROLE_", ""))
                .orElse("CLIENTE");

        return updateUseCase.execute(
                id,
                nombre,
                email,
                activo,
                nuevoIdRol,
                rolEjecutor
        );
    }

    @Override
    public Usuario get(Long id) {
        return getUseCase.execute(id);
    }

    @Override
    public Usuario getByEmail(String email) {
        return getByEmailUseCase.execute(email);
    }

    @Override
    public List<Usuario> list() {
        return listUseCase.execute();
    }

    @Override
    public void delete(Long id) {
        deleteUseCase.execute(id);
    }
}