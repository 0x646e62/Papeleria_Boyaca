package productos.domain.repository;

import productos.domain.model.Producto;
import java.util.List;
import java.util.Optional;

public interface ProductoRepository {
    Producto save(Producto producto);
    Optional<Producto> findById(Integer id);
    List<Producto> findAll();
    List<Producto> findByActivo(Boolean activo);
    List<Producto> findByIdCategoria(Integer idCategoria);
    List<Producto> findByActivoAndIdCategoria(Boolean activo, Integer idCategoria);
    void deleteById(Integer id);
    boolean existsById(Integer id);
}
