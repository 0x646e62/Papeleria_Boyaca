package productos.infrastructure.persistence;

import productos.domain.model.Producto;
import productos.domain.repository.ProductoRepository;
import productos.infrastructure.persistence.entity.ProductoEntity;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class ProductoRepositoryImpl implements ProductoRepository {

    private final ProductoJpaRepository jpaRepository;

    @Override
    public Producto save(Producto producto) {
        ProductoEntity entity = toEntity(producto);
        ProductoEntity saved = jpaRepository.save(entity);
        return toDomain(saved);
    }

    @Override
    public Optional<Producto> findById(Integer id) {
        return jpaRepository.findById(id).map(this::toDomain);
    }

    @Override
    public List<Producto> findAll() {
        return jpaRepository.findAll().stream()
            .map(this::toDomain)
            .collect(Collectors.toList());
    }

    @Override
    public List<Producto> findByActivo(Boolean activo) {
        return jpaRepository.findByActivo(activo).stream()
            .map(this::toDomain)
            .collect(Collectors.toList());
    }

    @Override
    public List<Producto> findByIdCategoria(Integer idCategoria) {
        return jpaRepository.findByIdCategoria(idCategoria).stream()
            .map(this::toDomain)
            .collect(Collectors.toList());
    }

    @Override
    public List<Producto> findByActivoAndIdCategoria(Boolean activo, Integer idCategoria) {
        return jpaRepository.findByActivoAndIdCategoria(activo, idCategoria).stream()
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

    private Producto toDomain(ProductoEntity entity) {
        return Producto.builder()
            .idProducto(entity.getIdProducto())
            .nombre(entity.getNombre())
            .descripcion(entity.getDescripcion())
            .precio(entity.getPrecio())
            .stock(entity.getStock())
            .imagenUrl(entity.getImagenUrl())
            .idCategoria(entity.getIdCategoria())
            .activo(entity.getActivo())
            .fechaCreacion(entity.getFechaCreacion())
            .build();
    }

    private ProductoEntity toEntity(Producto domain) {
        return ProductoEntity.builder()
            .idProducto(domain.getIdProducto())
            .nombre(domain.getNombre())
            .descripcion(domain.getDescripcion())
            .precio(domain.getPrecio())
            .stock(domain.getStock())
            .imagenUrl(domain.getImagenUrl())
            .idCategoria(domain.getIdCategoria())
            .activo(domain.getActivo())
            .fechaCreacion(domain.getFechaCreacion())
            .build();
    }
}
