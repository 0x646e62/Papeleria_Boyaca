package com.papeleria.roles.web;

import com.papeleria.roles.application.RoleUseCases;
import com.papeleria.roles.domain.model.Role;
import com.papeleria.roles.web.dto.RoleRequest;
import com.papeleria.roles.web.dto.RoleResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/roles")
public class RoleController {

    private final RoleUseCases roleService;

    public RoleController(RoleUseCases roleService) {
        this.roleService = roleService;
    }

    // Crear
    @PostMapping
    public ResponseEntity<RoleResponse> create(@RequestBody RoleRequest request) {
        Role created = roleService.create(request.getNombre(), request.getDescripcion());
        return ResponseEntity
                .created(URI.create("/api/roles/" + created.getId()))
                .body(new RoleResponse(created));
    }

    // Listar
    @GetMapping
    public ResponseEntity<List<RoleResponse>> list() {
        List<RoleResponse> roles = roleService.list()
                .stream()
                .map(RoleResponse::new)
                .collect(Collectors.toList());
        return ResponseEntity.ok(roles);
    }

    // Obtener por ID
    @GetMapping("/{id}")
    public ResponseEntity<RoleResponse> get(@PathVariable Long id) {
        Role role = roleService.get(id);
        return ResponseEntity.ok(new RoleResponse(role));
    }

    // Actualizar
    @PutMapping("/{id}")
    public ResponseEntity<RoleResponse> update(@PathVariable Long id,
                                               @RequestBody RoleRequest request) {
        Role updated = roleService.update(id, request.getNombre(), request.getDescripcion(), request.isActivo());
        return ResponseEntity.ok(new RoleResponse(updated));
    }

    // Eliminar
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        roleService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
