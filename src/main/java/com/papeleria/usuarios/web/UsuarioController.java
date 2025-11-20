package com.papeleria.usuarios.web;

import com.papeleria.usuarios.application.UsuarioUseCases;
import com.papeleria.usuarios.domain.model.Usuario;
import com.papeleria.usuarios.web.dto.UsuarioRequest;
import com.papeleria.usuarios.web.dto.UsuarioResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioUseCases usuarioService;

    public UsuarioController(UsuarioUseCases usuarioService) {
        this.usuarioService = usuarioService;
    }

    // Crear un nuevo usuario
    @PostMapping
    public ResponseEntity<UsuarioResponse> create(@RequestBody UsuarioRequest request) {
        Usuario created = usuarioService.create(
                request.getNombre(),
                request.getEmail(),
                request.getContrasena(),
                request.getIdRol()
        );

        return ResponseEntity
                .created(URI.create("/api/usuarios/" + created.getId()))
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
    public ResponseEntity<UsuarioResponse> get(@PathVariable Long id) {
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
            @RequestBody UsuarioRequest request) {

        Usuario updated = usuarioService.update(
                id,
                request.getNombre(),
                request.getEmail(),
                request.getContrasena(),
                request.getIdRol(),
                request.isActivo()
        );
        return ResponseEntity.ok(new UsuarioResponse(updated));
    }

    //Eliminar usuario
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        usuarioService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
