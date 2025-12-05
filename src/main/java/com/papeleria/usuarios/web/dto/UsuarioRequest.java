package com.papeleria.usuarios.web.dto;

public class UsuarioRequest {
    private String nombre;
    private String email;
    private String contrasena;
    private boolean activo; // para update
    private Long idRol;     // 👈 nuevo campo para rol

    public String getNombre() { return nombre; }
    public String getEmail() { return email; }
    public String getContrasena() { return contrasena; }
    public boolean isActivo() { return activo; }
    public Long getIdRol() { return idRol; }
}
