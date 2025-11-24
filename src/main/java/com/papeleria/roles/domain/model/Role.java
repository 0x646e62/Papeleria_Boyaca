package com.papeleria.roles.domain.model;

public class Role {
    private Long id;
    private String nombre;
    private String descripcion;
    private boolean activo;

    public Role(Long id, String nombre, String descripcion, boolean activo) {
        this.id = id;
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.activo = activo;
    }

    // Fábricas cómodas
    public static Role create(String nombre, String descripcion) {
        return new Role(null, nombre, descripcion, true);
    }

    // getters/setters
    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public String getDescripcion() { return descripcion; }
    public boolean isActivo() { return activo; }

    public void setId(Long id) { this.id = id; }
    public void rename(String nuevoNombre){ this.nombre = nuevoNombre; }
    public void changeDescription(String nuevaDescripcion){ this.descripcion = nuevaDescripcion; }
    public void activate(){ this.activo = true; }
    public void deactivate(){ this.activo = false; }
}
