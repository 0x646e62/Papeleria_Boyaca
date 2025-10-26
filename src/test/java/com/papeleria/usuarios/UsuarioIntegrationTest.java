package com.papeleria.usuarios;

import com.papeleria.usuarios.application.UsuarioUseCases;
import com.papeleria.usuarios.domain.model.Usuario;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@SpringBootTest
@Transactional // rollback automático después de cada test
public class UsuarioIntegrationTest {

    @Autowired
    private UsuarioUseCases usuarioService;

    @Test
    void testCrearYListarUsuario() {
        // 🧩 Datos de entrada
        String nombre = "Laura Mendoza";
        String email = "laura.test@boyaca.com";
        String contrasenaPlano = "123456";
        Long idRol = 1L; // Debe existir en roles_service.roles

        // 💾 Crear usuario
        Usuario creado = usuarioService.create(nombre, email, contrasenaPlano, idRol);

        // ✅ Verificaciones
        Assertions.assertNotNull(creado.getId(), "El ID del usuario no debería ser nulo");
        Assertions.assertEquals(nombre, creado.getNombre());
        Assertions.assertEquals(email, creado.getEmail());
        Assertions.assertEquals(idRol, creado.getIdRol());
        Assertions.assertNotEquals(contrasenaPlano, creado.getContrasena(), "La contraseña debe estar cifrada");

        // 📋 Listar usuarios
        List<Usuario> usuarios = usuarioService.list();
        Assertions.assertTrue(usuarios.stream().anyMatch(u -> u.getEmail().equals(email)),
                "El usuario creado debe aparecer en la lista");

        // 🧹 Eliminar usuario
        usuarioService.delete(creado.getId());
    }
}
