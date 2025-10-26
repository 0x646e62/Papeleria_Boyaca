package com.papeleria.usuarios.application.usecase;

import com.papeleria.usuarios.domain.model.Usuario;
import com.papeleria.usuarios.domain.ports.UsuarioRepository;
import com.papeleria.usuarios.infrastructure.repository.JpaRolRepository;
import org.springframework.stereotype.Service;

@Service
public class UpdateUsuarioUseCase {

    private final UsuarioRepository repository;
    private final JpaRolRepository rolRepository;

    public UpdateUsuarioUseCase(UsuarioRepository repository, JpaRolRepository rolRepository) {
        this.repository = repository;
        this.rolRepository = rolRepository;
    }

    public Usuario execute(Long id, String nombre, String email, String contrasena, Long idRol, boolean activo) {
        Usuario usuario = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con id " + id));

        // Reglas de dominio
        if (nombre != null && !nombre.isBlank()) usuario.rename(nombre);
        if (email != null && !email.isBlank()) {
            // si el email cambia, podrías validar duplicado aquí (omito para simplificar)
            usuario.changeEmail(email);
        }
        if (contrasena != null && !contrasena.isBlank()) usuario.changePassword(contrasena);

        if (idRol != null) {
            if (!rolRepository.existsById(idRol)) {
                throw new IllegalArgumentException("Rol no encontrado con id " + idRol);
            }
            usuario.changeRole(idRol);
        }

        if (activo) usuario.activate(); else usuario.deactivate();

        return repository.save(usuario);
    }
}
