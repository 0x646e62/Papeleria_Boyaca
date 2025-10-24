package com.papeleria.roles.domain.model;

public class Role {
    private Long id;
    private String name;
    private String description;
    private boolean active;

    public Role(Long id, String name, String description, boolean active) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.active = active;
    }

    // Fábricas cómodas
    public static Role create(String name, String description) {
        return new Role(null, name, description, true);
    }

    // getters/setters
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public boolean isActive() { return active; }

    public void setId(Long id) { this.id = id; }
    public void rename(String newName){ this.name = newName; }
    public void changeDescription(String newDesc){ this.description = newDesc; }
    public void activate(){ this.active = true; }
    public void deactivate(){ this.active = false; }
}
