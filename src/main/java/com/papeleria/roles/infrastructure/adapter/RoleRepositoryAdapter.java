package com.papeleria.roles.infrastructure.adapter;

import com.papeleria.roles.domain.model.Role;
import com.papeleria.roles.domain.ports.RoleRepository;
import com.papeleria.roles.infrastructure.repository.JpaRoleRepository;
import com.papeleria.roles.infrastructure.repository.RoleEntity;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
public class RoleRepositoryAdapter implements RoleRepository {

    private final JpaRoleRepository jpaRepo;

    public RoleRepositoryAdapter(JpaRoleRepository jpaRepo) {
        this.jpaRepo = jpaRepo;
    }

    private RoleEntity toEntity(Role role) {
        // Mapear de dominio (español) a entidad (inglés - BD)
        return new RoleEntity(role.getId(), role.getNombre(), role.getDescripcion(), role.isActivo());
    }

    private Role toDomain(RoleEntity entity) {
        // Mapear de entidad (inglés - BD) a dominio (español)
        return new Role(entity.getId(), entity.getName(), entity.getDescription(), entity.isActive());
    }

    @Override
    public Role save(Role role) {
        RoleEntity entity = jpaRepo.save(toEntity(role));
        return toDomain(entity);
    }

    @Override
    public Optional<Role> findById(Long id) {
        return jpaRepo.findById(id).map(this::toDomain);
    }

    @Override
    public List<Role> findAll() {
        return jpaRepo.findAll().stream().map(this::toDomain).collect(Collectors.toList());
    }

    @Override
    public void deleteById(Long id) {
        jpaRepo.deleteById(id);
    }

    @Override
    public boolean existsByName(String name) {
        return jpaRepo.existsByName(name);
    }
}
