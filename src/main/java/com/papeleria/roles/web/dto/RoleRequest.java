package com.papeleria.roles.web.dto;

public class RoleRequest {
    private String nombre;
    private String descripcion;
    private boolean activo;

    public String getNombre() { return nombre; }
    public String getDescripcion() { return descripcion; }
    public boolean isActivo() { return activo; }
}
