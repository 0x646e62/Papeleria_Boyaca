package com.papeleria.roles.application.usecase;

import com.papeleria.roles.domain.model.Role;
import com.papeleria.roles.domain.ports.RoleRepository;
import org.springframework.stereotype.Service;

@Service
public class CreateRoleUseCase {

    private final RoleRepository repository;

    public CreateRoleUseCase(RoleRepository repository) {
        this.repository = repository;
    }

    public Role execute(String name, String description) {
        // 1️⃣ Validar duplicado
        if (repository.existsByName(name)) {
            throw new IllegalArgumentException("El rol '" + name + "' ya existe");
        }

        // 2️⃣ Crear rol de dominio
        Role role = Role.create(name, description);

        // 3️⃣ Guardar
        return repository.save(role);
    }
}
