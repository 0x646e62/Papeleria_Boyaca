package com.papeleria.usuarios.web;

import com.papeleria.usuarios.application.UsuarioUseCases;
import com.papeleria.usuarios.domain.model.Usuario;
import com.papeleria.usuarios.infrastructure.security.JwtTokenValidator;
import com.papeleria.usuarios.web.dto.UsuarioRequest;
import com.papeleria.usuarios.web.dto.UsuarioResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioUseCases usuarioService;
    private final JwtTokenValidator jwtTokenValidator;

    public UsuarioController(UsuarioUseCases usuarioService, JwtTokenValidator jwtTokenValidator) {
        this.usuarioService = usuarioService;
        this.jwtTokenValidator = jwtTokenValidator;
    }

    // Crear un nuevo usuario
    @PostMapping
    public ResponseEntity<UsuarioResponse> create(@RequestBody UsuarioRequest request) {
        Usuario created = usuarioService.create(
                request.getNombre(),
                request.getEmail(),
                request.getContrasena(),
                request.getIdRol() != null ? request.getIdRol() : 2L // 👈 rol por defecto CLIENTE
        );

        URI location = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(created.getId())
                .toUri();

        return ResponseEntity.created(location)
                .body(new UsuarioResponse(created));
    }

    // Listar todos los usuarios
    @GetMapping
    public ResponseEntity<List<UsuarioResponse>> list() {
        List<UsuarioResponse> usuarios = usuarioService.list()
                .stream()
                .map(UsuarioResponse::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(usuarios);
    }

    // Obtener un usuario por ID
    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponse> get(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {

        String token = authHeader.substring(7);
        String rolEjecutor = jwtTokenValidator.getRoleFromToken(token);
        Long idUsuarioAutenticado = jwtTokenValidator.getIdUsuarioClaimFromToken(token);

        boolean isAdmin = "ADMIN".equals(rolEjecutor);

        if (!isAdmin && !idUsuarioAutenticado.equals(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Usuario usuario = usuarioService.get(id);
        return ResponseEntity.ok(new UsuarioResponse(usuario));
    }

    // Obtener un usuario por email
    @GetMapping("/email/{email}")
    public ResponseEntity<UsuarioResponse> getByEmail(@PathVariable String email) {
        Usuario usuario = usuarioService.getByEmail(email);
        return ResponseEntity.ok(new UsuarioResponse(usuario));
    }

    // Actualizar usuario
    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponse> update(
            @PathVariable Long id,
            @RequestBody UsuarioRequest request,
            @RequestHeader("Authorization") String authHeader) {

        String token = authHeader.substring(7);
        String rolEjecutor = jwtTokenValidator.getRoleFromToken(token);
        Long idUsuarioAutenticado = jwtTokenValidator.getIdUsuarioClaimFromToken(token);

        boolean isAdmin = "ADMIN".equals(rolEjecutor);

        if (!isAdmin && !idUsuarioAutenticado.equals(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Usuario updated = usuarioService.update(
                id,
                request.getNombre(),
                request.getEmail(),
                request.getContrasena(),
                request.getActivo(),
                request.getIdRol(),   // 👈 ahora pasamos el nuevo rol
                rolEjecutor           // 👈 rol del usuario que ejecuta la acción
        );
        return ResponseEntity.ok(new UsuarioResponse(updated));
    }

    // Eliminar usuario
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {

        String token = authHeader.substring(7);
        String rolEjecutor = jwtTokenValidator.getRoleFromToken(token);
        Long idUsuarioAutenticado = jwtTokenValidator.getIdUsuarioClaimFromToken(token);

        boolean isAdmin = "ADMIN".equals(rolEjecutor);

        if (!isAdmin && !idUsuarioAutenticado.equals(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        usuarioService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
