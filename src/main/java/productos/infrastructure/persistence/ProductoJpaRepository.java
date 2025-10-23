package productos.infrastructure.persistence;

import productos.infrastructure.persistence.entity.ProductoEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductoJpaRepository extends JpaRepository<ProductoEntity, Integer> {
    List<ProductoEntity> findByIdCategoria(Integer idCategoria);
    List<ProductoEntity> findByActivo(Boolean activo);
}

