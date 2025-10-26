package com.papeleria.usuarios.domain.model;

public class Usuario {
    private Long id;
    private String nombre;
    private String email;
    private String contrasena;
    private Long idRol;         // FK a roles_service.roles(id)
    private boolean activo;
    private java.time.LocalDateTime fechaCreacion;

    public Usuario(Long id, String nombre, String email, String contrasena,
                   Long idRol, boolean activo, java.time.LocalDateTime fechaCreacion) {
        this.id = id;
        this.nombre = nombre;
        this.email = email;
        this.contrasena = contrasena;
        this.idRol = idRol;
        this.activo = activo;
        this.fechaCreacion = fechaCreacion;
    }

    // Fábricas cómodas
    public static Usuario create(String nombre, String email, String contrasena, Long idRol) {
        return new Usuario(null, nombre, email, contrasena, idRol, true, java.time.LocalDateTime.now());
    }

    // getters
    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public String getEmail() { return email; }
    public String getContrasena() { return contrasena; }
    public Long getIdRol() { return idRol; }
    public boolean isActivo() { return activo; }
    public java.time.LocalDateTime getFechaCreacion() { return fechaCreacion; }

    // setters / mutadores de dominio
    public void setId(Long id) { this.id = id; }
    public void rename(String nuevoNombre) { this.nombre = nuevoNombre; }
    public void changeEmail(String nuevoEmail) { this.email = nuevoEmail; }
    public void changePassword(String nuevaContrasena) { this.contrasena = nuevaContrasena; }
    public void changeRole(Long nuevoIdRol) { this.idRol = nuevoIdRol; }
    public void activate() { this.activo = true; }
    public void deactivate() { this.activo = false; }
    public void setFechaCreacion(java.time.LocalDateTime fecha) { this.fechaCreacion = fecha; }
}
