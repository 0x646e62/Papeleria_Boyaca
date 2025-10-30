package categorias.infrastructure.persistence;

import categorias.domain.model.Categoria;
import categorias.domain.repository.CategoriaRepository;
import categorias.infrastructure.persistence.entity.CategoriaEntity;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class CategoriaRepositoryImpl implements CategoriaRepository {

    private final CategoriaJpaRepository jpaRepository;

    @Override
    public Categoria save(Categoria categoria) {
        CategoriaEntity entity = toEntity(categoria);
        CategoriaEntity saved = jpaRepository.save(entity);
        return toDomain(saved);
    }

    @Override
    public Optional<Categoria> findById(Integer id) {
        return jpaRepository.findById(id).map(this::toDomain);
    }

    @Override
    public List<Categoria> findAll() {
        return jpaRepository.findAll().stream()
            .map(this::toDomain)
            .collect(Collectors.toList());
    }

    @Override
    public List<Categoria> findByActivo(Boolean activo) {
        return jpaRepository.findByActivo(activo).stream()
            .map(this::toDomain)
            .collect(Collectors.toList());
    }

    @Override
    public void deleteById(Integer id) {
        jpaRepository.deleteById(id);
    }

    @Override
    public boolean existsById(Integer id) {
        return jpaRepository.existsById(id);
    }

    private Categoria toDomain(CategoriaEntity entity) {
        return Categoria.builder()
            .idCategoria(entity.getIdCategoria())
            .nombre(entity.getNombre())
            .descripcion(entity.getDescripcion())
            .activo(entity.getActivo())
            .build();
    }

    private CategoriaEntity toEntity(Categoria domain) {
        return CategoriaEntity.builder()
            .idCategoria(domain.getIdCategoria())
            .nombre(domain.getNombre())
            .descripcion(domain.getDescripcion())
            .activo(domain.getActivo())
            .build();
    }
}

