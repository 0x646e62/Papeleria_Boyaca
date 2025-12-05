package com.papeleria.usuarios.domain.model;

import java.time.LocalDateTime;

public class Usuario {
    private Long id;                 // ID local en tu base
    private String supabaseId;       // ID de Supabase Auth
    private String nombre;
    private String email;
    private String contrasena;
    private boolean activo;
    private LocalDateTime fechaCreacion;
    private Long idRol;              // 👈 campo para rol (FK a roles_service.roles)

    public Usuario(Long id, String supabaseId, String nombre, String email, String contrasena,
                   boolean activo, LocalDateTime fechaCreacion, Long idRol) {
        this.id = id;
        this.supabaseId = supabaseId;
        this.nombre = nombre;
        this.email = email;
        this.contrasena = contrasena;
        this.activo = activo;
        this.fechaCreacion = fechaCreacion;
        this.idRol = idRol;
    }

    // Fábrica: al inicio no conoces el supabaseId, lo asignas después de crear en Supabase
    public static Usuario create(String nombre, String email, String contrasena, Long idRol) {
        return new Usuario(null, null, nombre, email, contrasena, true, LocalDateTime.now(), idRol);
    }

    // Getters
    public Long getId() { return id; }
    public String getSupabaseId() { return supabaseId; }
    public String getNombre() { return nombre; }
    public String getEmail() { return email; }
    public String getContrasena() { return contrasena; }
    public boolean isActivo() { return activo; }
    public LocalDateTime getFechaCreacion() { return fechaCreacion; }
    public Long getIdRol() { return idRol; }

    // Setters / mutadores de dominio
    public void setId(Long id) { this.id = id; }
    public void setSupabaseId(String supabaseId) { this.supabaseId = supabaseId; }
    public void rename(String nuevoNombre) { this.nombre = nuevoNombre; }
    public void changeEmail(String nuevoEmail) { this.email = nuevoEmail; }
    public void changePassword(String nuevaContrasena) { this.contrasena = nuevaContrasena; }
    public void activate() { this.activo = true; }
    public void deactivate() { this.activo = false; }
    public void setFechaCreacion(LocalDateTime fecha) { this.fechaCreacion = fecha; }
    public void setIdRol(Long idRol) { this.idRol = idRol; }
}
