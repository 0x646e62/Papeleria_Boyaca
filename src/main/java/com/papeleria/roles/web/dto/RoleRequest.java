package com.papeleria.roles.web.dto;

public class RoleRequest {
    private String name;
    private String description;
    private boolean active;

    public String getName() { return name; }
    public String getDescription() { return description; }
    public boolean isActive() { return active; }
}
