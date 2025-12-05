package com.papeleria.usuarios.web.dto;

public class UsuarioRequest {
    private String nombre;
    private String email;
    private String contrasena;
    private Boolean activo; // 👈 ahora objeto, puede ser null
    private Long idRol;

    public String getNombre() { return nombre; }
    public String getEmail() { return email; }
    public String getContrasena() { return contrasena; }
    public Boolean getActivo() { return activo; } // 👈 getter ajustado
    public Long getIdRol() { return idRol; }
}
