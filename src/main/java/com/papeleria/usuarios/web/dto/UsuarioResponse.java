package com.papeleria.usuarios.web.dto;

import com.papeleria.usuarios.domain.model.Usuario;

public class UsuarioResponse {
    private Long id;
    private String nombre;
    private String email;
    private boolean activo;
    private java.time.LocalDateTime fechaCreacion;
    private Long idRol;   // 👈 nuevo campo

    public UsuarioResponse(Usuario u) {
        this.id = u.getId();
        this.nombre = u.getNombre();
        this.email = u.getEmail();
        this.activo = u.isActivo();
        this.fechaCreacion = u.getFechaCreacion();
        this.idRol = u.getIdRol(); // 👈 mapeo del rol
    }

    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public String getEmail() { return email; }
    public boolean isActivo() { return activo; }
    public java.time.LocalDateTime getFechaCreacion() { return fechaCreacion; }
    public Long getIdRol() { return idRol; }
}
