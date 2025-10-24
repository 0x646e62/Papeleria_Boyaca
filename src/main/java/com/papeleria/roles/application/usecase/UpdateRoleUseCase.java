package com.papeleria.roles.application.usecase;

import com.papeleria.roles.domain.model.Role;
import com.papeleria.roles.domain.ports.RoleRepository;
import org.springframework.stereotype.Service;

@Service
public class UpdateRoleUseCase {

    private final RoleRepository repository;

    public UpdateRoleUseCase(RoleRepository repository) {
        this.repository = repository;
    }

    public Role execute(Long id, String newName, String newDescription, boolean active) {
        Role role = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Rol no encontrado con id " + id));

        // Actualizar valores del dominio
        role.rename(newName);
        role.changeDescription(newDescription);
        if (active) role.activate();
        else role.deactivate();

        return repository.save(role);
    }
}
