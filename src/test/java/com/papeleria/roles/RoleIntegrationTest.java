package com.papeleria.roles;

import com.papeleria.roles.domain.model.Role;
import com.papeleria.roles.infrastructure.adapter.RoleRepositoryAdapter;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.List;

@SpringBootTest
@Transactional // ✅ se revierte al finalizar el test (no ensucia la BD)
public class RoleIntegrationTest {

    @Autowired
    private RoleRepositoryAdapter roleRepository;

    @Test
    void testCreateFindAndDeleteRole() {
        // 1️⃣ Crear
        Role created = Role.create("TEST_ROLE", "Rol de prueba para integración");
        Role saved = roleRepository.save(created);
        Assertions.assertNotNull(saved.getId(), "El ID no debería ser nulo al guardar.");

        // 2️⃣ Consultar
        Optional<Role> found = roleRepository.findById(saved.getId());
        Assertions.assertTrue(found.isPresent(), "El rol debería existir en la base de datos.");
        Assertions.assertEquals("TEST_ROLE", found.get().getNombre());

        // 3️⃣ Listar
        List<Role> all = roleRepository.findAll();
        Assertions.assertFalse(all.isEmpty(), "La lista de roles no debería estar vacía.");

        // 4️⃣ Eliminar
        roleRepository.deleteById(saved.getId());

        Optional<Role> deleted = roleRepository.findById(saved.getId());
        Assertions.assertTrue(deleted.isEmpty(), "El rol debería haber sido eliminado.");

        System.out.println("✅ Test completado: flujo de creación, consulta y eliminación verificado correctamente.");
    }
}
