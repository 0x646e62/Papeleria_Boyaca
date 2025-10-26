package com.papeleria.usuarios.application.usecase;

import com.papeleria.usuarios.domain.model.Usuario;
import com.papeleria.usuarios.domain.ports.RoleRepository;
import com.papeleria.usuarios.domain.ports.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Caso de uso para crear un nuevo usuario.
 * - Valida que el rol exista en la base de datos.
 * - Cifra la contraseña antes de persistir.
 * - Asigna el rol mediante su ID (FK).
 */
@Service
public class CreateUsuarioUseCase {

    private final UsuarioRepository usuarioRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public CreateUsuarioUseCase(
            UsuarioRepository usuarioRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.usuarioRepository = usuarioRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Ejecuta la creación de un nuevo usuario validando el rol.
     * @param usuario Objeto de dominio con los datos del usuario.
     * @param idRol ID del rol a asignar.
     * @return Usuario persistido en base de datos.
     */
    @Transactional
    public Usuario execute(Usuario usuario, Long idRol) {
        //  Validar existencia del rol en roles_service
        if (roleRepository.findById(idRol).isEmpty()) {
            throw new IllegalArgumentException(" Rol no encontrado con id: " + idRol);
        }

        //  Cifrar contraseña antes de persistir
        String encryptedPassword = passwordEncoder.encode(usuario.getContrasena());
        usuario.changePassword(encryptedPassword);

        // Asignar rol (solo se guarda el idRol)
        usuario.changeRole(idRol);

        // Guardar usuario
        return usuarioRepository.save(usuario);
    }
}
