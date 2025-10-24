package com.papeleria.roles.application.usecase;

import com.papeleria.roles.domain.model.Role;
import com.papeleria.roles.domain.ports.RoleRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ListRolesUseCase {

    private final RoleRepository repository;

    public ListRolesUseCase(RoleRepository repository) {
        this.repository = repository;
    }

    public List<Role> execute() {
        return repository.findAll();
    }
}
