package com.papeleria.roles.web.dto;

import com.papeleria.roles.domain.model.Role;

public class RoleResponse {
    private Long id;
    private String name;
    private String description;
    private boolean active;

    public RoleResponse(Role role) {
        this.id = role.getId();
        this.name = role.getName();
        this.description = role.getDescription();
        this.active = role.isActive();
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public boolean isActive() { return active; }
}
