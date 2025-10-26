package com.papeleria.usuarios.web.dto;

public class UsuarioRequest {
    private String nombre;
    private String email;
    private String contrasena;
    private Long idRol;     // FK a roles_service.roles
    private boolean activo; // para update

    public String getNombre() { return nombre; }
    public String getEmail() { return email; }
    public String getContrasena() { return contrasena; }
    public Long getIdRol() { return idRol; }
    public boolean isActivo() { return activo; }
}
