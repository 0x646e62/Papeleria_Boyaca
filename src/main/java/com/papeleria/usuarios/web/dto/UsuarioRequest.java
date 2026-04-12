package com.papeleria.usuarios.web.dto;

public class UsuarioRequest {

    private String nombre;
    private String email;
    private Boolean activo;
    private Long idRol;
    private String supabaseId;

    // Getters
    public String getNombre() { return nombre; }
    public String getEmail() { return email; }
    public Boolean getActivo() { return activo; }
    public Long getIdRol() { return idRol; }
    public String getSupabaseId() { return supabaseId; }

    // Setters
    public void setNombre(String nombre) { this.nombre = nombre; }
    public void setEmail(String email) { this.email = email; }
    public void setActivo(Boolean activo) { this.activo = activo; }
    public void setIdRol(Long idRol) { this.idRol = idRol; }
    public void setSupabaseId(String supabaseId) { this.supabaseId = supabaseId; } 
}