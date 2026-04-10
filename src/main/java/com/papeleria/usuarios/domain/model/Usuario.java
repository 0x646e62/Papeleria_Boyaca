package com.papeleria.usuarios.domain.model;

import java.time.LocalDateTime;

public class Usuario {
    private Long id;
    private String supabaseId;
    private String nombre;
    private String email;
    private boolean activo;
    private LocalDateTime fechaCreacion;
    private Long idRol;

    public Usuario(Long id, String supabaseId, String nombre, String email,
            boolean activo, LocalDateTime fechaCreacion, Long idRol) {
        this.id = id;
        this.supabaseId = supabaseId;
        this.nombre = nombre;
        this.email = email;
        this.activo = activo;
        this.fechaCreacion = fechaCreacion;
        this.idRol = idRol;
    }

    public static Usuario create(String nombre, String email, Long idRol) {
        return new Usuario(null, null, nombre, email, true, LocalDateTime.now(), idRol);
    }

    // getters
    public Long getId() {
        return id;
    }

    public String getSupabaseId() {
        return supabaseId;
    }

    public String getNombre() {
        return nombre;
    }

    public String getEmail() {
        return email;
    }

    public boolean isActivo() {
        return activo;
    }

    public LocalDateTime getFechaCreacion() {
        return fechaCreacion;
    }

    public Long getIdRol() {
        return idRol;
    }

    //Setters

    public void setSupabaseId(String supabaseId) {
        this.supabaseId = supabaseId;
    }

    public void rename(String nuevoNombre) {
        this.nombre = nuevoNombre;
    }

    public void changeEmail(String nuevoEmail) {
        this.email = nuevoEmail;
    }

    public void activate() {
        this.activo = true;
    }

    public void deactivate() {
        this.activo = false;
    }

    public void setIdRol(Long idRol) {
        this.idRol = idRol;
    }
}
