package com.papeleria.roles.web.dto;

import com.papeleria.roles.domain.model.Role;

public class RoleResponse {
    private Long id;
    private String nombre;
    private String descripcion;
    private boolean activo;

    public RoleResponse(Role role) {
        this.id = role.getId();
        this.nombre = role.getNombre();
        this.descripcion = role.getDescripcion();
        this.activo = role.isActivo();
    }

    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public String getDescripcion() { return descripcion; }
    public boolean isActivo() { return activo; }
}
