package com.papeleria.roles.application.usecase;

import com.papeleria.roles.domain.ports.RoleRepository;
import org.springframework.stereotype.Service;

@Service
public class DeleteRoleUseCase {

    private final RoleRepository repository;

    public DeleteRoleUseCase(RoleRepository repository) {
        this.repository = repository;
    }

    public void execute(Long id) {
        if (!repository.findById(id).isPresent()) {
            throw new IllegalArgumentException("Rol no encontrado con id " + id);
        }
        repository.deleteById(id);
    }
}
