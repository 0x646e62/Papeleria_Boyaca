package com.papeleria.autenticacion.infrastructure.adapter;

import com.papeleria.autenticacion.domain.model.Usuario;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCrypt;
import org.springframework.stereotype.Repository;

@Repository
public class UsuarioPostgresAdapter {

    private final JdbcTemplate jdbcTemplate;

    public UsuarioPostgresAdapter(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * Registra un usuario en la base de datos local (usuarios_service.usuarios).
     * Si el usuario ya existe, omite la inserción y muestra un log informativo.
     */
    public void registerUsuario(Usuario usuario) {
        try {
            // Verificar si el correo ya existe
            String checkSql = "SELECT COUNT(*) FROM usuarios_service.usuarios WHERE email = ?";
            Integer count = jdbcTemplate.queryForObject(checkSql, Integer.class, usuario.getEmail());

            if (count != null && count > 0) {
                System.out.printf("⚠️ Usuario con email '%s' ya existe, se omite inserción.%n", usuario.getEmail());
                return;
            }

            // Hash de contraseña si no está hasheada
            String hashedPassword = usuario.getPassword();
            if (!hashedPassword.startsWith("$2a$")) {
                hashedPassword = BCrypt.hashpw(usuario.getPassword(), BCrypt.gensalt());
            }

            // Inserción en la tabla
            String sql = """
                INSERT INTO usuarios_service.usuarios
                (email, contrasena, nombre, activo, fecha_creacion, id_rol)
                VALUES (?, ?, ?, true, NOW(), ?)
            """;

            jdbcTemplate.update(sql,
                    usuario.getEmail(),
                    hashedPassword,
                    usuario.getNombre(),
                    usuario.getRol()
            );

            System.out.printf("✅ Usuario '%s' registrado exitosamente en usuarios_service.usuarios%n", usuario.getEmail());

        } catch (DataAccessException e) {
            System.err.printf("❌ Error al registrar usuario '%s': %s%n", usuario.getEmail(), e.getMessage());
        } catch (Exception e) {
            System.err.printf("⚠️ Excepción inesperada al registrar usuario '%s': %s%n", usuario.getEmail(), e.getMessage());
        }
    }
}
