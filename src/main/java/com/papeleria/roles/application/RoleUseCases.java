package com.papeleria.roles.application;

import com.papeleria.roles.domain.model.Role;
import java.util.List;

public interface RoleUseCases {
    Role create(String name, String description);
    Role update(Long id, String name, String description, boolean active);
    Role get(Long id);
    List<Role> list();
    void delete(Long id);
}
