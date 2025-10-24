package com.papeleria.roles.application.usecase;

import com.papeleria.roles.domain.model.Role;
import com.papeleria.roles.domain.ports.RoleRepository;
import org.springframework.stereotype.Service;

@Service
public class GetRoleUseCase {

    private final RoleRepository repository;

    public GetRoleUseCase(RoleRepository repository) {
        this.repository = repository;
    }

    public Role execute(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Rol no encontrado con id " + id));
    }
}
