package com.papeleria.usuarios.infrastructure.adapter;

import com.papeleria.usuarios.domain.model.Usuario;
import com.papeleria.usuarios.domain.ports.UsuarioRepository;
import com.papeleria.usuarios.infrastructure.repository.JpaUsuarioRepository;
import com.papeleria.usuarios.infrastructure.repository.RolEntity;
import com.papeleria.usuarios.infrastructure.repository.UsuarioEntity;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
public class UsuarioRepositoryAdapter implements UsuarioRepository {

    private final JpaUsuarioRepository jpaRepo;

    public UsuarioRepositoryAdapter(JpaUsuarioRepository jpaRepo) {
        this.jpaRepo = jpaRepo;
    }

    private Usuario toDomain(UsuarioEntity e) {
        return new Usuario(
                e.getIdUsuario(),
                e.getNombre(),
                e.getEmail(),
                e.getContrasena(),
                e.getRol() != null ? e.getRol().getId() : null,
                e.isActivo(),
                e.getFechaCreacion()
        );
    }

    private UsuarioEntity toEntity(Usuario u) {
        RolEntity rolRef = null;
        if (u.getIdRol() != null) {
            rolRef = RolEntity.builder().id(u.getIdRol()).build(); // referencia “ligera” para FK
        }

        return UsuarioEntity.builder()
                .idUsuario(u.getId())
                .nombre(u.getNombre())
                .email(u.getEmail())
                .contrasena(u.getContrasena())
                .rol(rolRef)
                .activo(u.isActivo())
                .fechaCreacion(u.getFechaCreacion())
                .build();
    }

    @Override
    public Usuario save(Usuario usuario) {
        UsuarioEntity saved = jpaRepo.save(toEntity(usuario));
        return toDomain(saved);
    }

    @Override
    public Optional<Usuario> findById(Long id) {
        return jpaRepo.findById(id).map(this::toDomain);
    }

    @Override
    public Optional<Usuario> findByEmail(String email) {
        return jpaRepo.findByEmail(email).map(this::toDomain);
    }

    @Override
    public List<Usuario> findAll() {
        return jpaRepo.findAll().stream().map(this::toDomain).collect(Collectors.toList());
    }

    @Override
    public void deleteById(Long id) {
        jpaRepo.deleteById(id);
    }

    @Override
    public boolean existsByEmail(String email) {
        return jpaRepo.existsByEmail(email);
    }
}
