package com.papeleria.usuarios.web.dto;

import com.papeleria.usuarios.domain.model.Usuario;

public class UsuarioResponse {
    private Long id;
    private String nombre;
    private String email;
    private Long idRol;
    private boolean activo;
    private java.time.LocalDateTime fechaCreacion;

    public UsuarioResponse(Usuario u) {
        this.id = u.getId();
        this.nombre = u.getNombre();
        this.email = u.getEmail();
        this.idRol = u.getIdRol();
        this.activo = u.isActivo();
        this.fechaCreacion = u.getFechaCreacion();
    }

    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public String getEmail() { return email; }
    public Long getIdRol() { return idRol; }
    public boolean isActivo() { return activo; }
    public java.time.LocalDateTime getFechaCreacion() { return fechaCreacion; }
}
