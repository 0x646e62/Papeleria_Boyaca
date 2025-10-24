package com.papeleria.roles.application;

import com.papeleria.roles.domain.model.Role;
import com.papeleria.roles.application.usecase.*;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class RoleService implements RoleUseCases {

    private final CreateRoleUseCase createRoleUseCase;
    private final UpdateRoleUseCase updateRoleUseCase;
    private final GetRoleUseCase getRoleUseCase;
    private final ListRolesUseCase listRolesUseCase;
    private final DeleteRoleUseCase deleteRoleUseCase;

    public RoleService(CreateRoleUseCase createRoleUseCase,
                       UpdateRoleUseCase updateRoleUseCase,
                       GetRoleUseCase getRoleUseCase,
                       ListRolesUseCase listRolesUseCase,
                       DeleteRoleUseCase deleteRoleUseCase) {
        this.createRoleUseCase = createRoleUseCase;
        this.updateRoleUseCase = updateRoleUseCase;
        this.getRoleUseCase = getRoleUseCase;
        this.listRolesUseCase = listRolesUseCase;
        this.deleteRoleUseCase = deleteRoleUseCase;
    }

    @Override
    public Role create(String name, String description) {
        return createRoleUseCase.execute(name, description);
    }

    @Override
    public Role update(Long id, String name, String description, boolean active) {
        return updateRoleUseCase.execute(id, name, description, active);
    }

    @Override
    public Role get(Long id) {
        return getRoleUseCase.execute(id);
    }

    @Override
    public List<Role> list() {
        return listRolesUseCase.execute();
    }

    @Override
    public void delete(Long id) {
        deleteRoleUseCase.execute(id);
    }
}
