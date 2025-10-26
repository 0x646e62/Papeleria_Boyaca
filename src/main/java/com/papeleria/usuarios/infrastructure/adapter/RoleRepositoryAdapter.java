package com.papeleria.usuarios.infrastructure.adapter;

import com.papeleria.usuarios.domain.model.Rol;
import com.papeleria.usuarios.domain.ports.RoleRepository;
import com.papeleria.usuarios.infrastructure.repository.JpaRolRepository;
import com.papeleria.usuarios.infrastructure.repository.RolEntity;

import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Adaptador que conecta el puerto RoleRepository con la base de datos JPA.
 */
@Repository
public class RoleRepositoryAdapter implements RoleRepository {

    private final JpaRolRepository jpaRepo;

    public RoleRepositoryAdapter(JpaRolRepository jpaRepo) {
        this.jpaRepo = jpaRepo;
    }

    private Rol toDomain(RolEntity entity) {
        return new Rol(entity.getId(), entity.getName());
    }

    @Override
    public Optional<Rol> findById(Long id) {
        return jpaRepo.findById(id).map(this::toDomain);
    }

    @Override
    public List<Rol> findAll() {
        return jpaRepo.findAll().stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public boolean existsByName(String name) {
        return jpaRepo.existsByName(name);
    }
}
