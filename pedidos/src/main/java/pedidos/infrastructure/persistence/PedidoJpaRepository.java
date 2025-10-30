package pedidos.infrastructure.persistence;

import pedidos.infrastructure.persistence.entity.PedidoEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PedidoJpaRepository extends JpaRepository<PedidoEntity, Integer> {
    List<PedidoEntity> findByIdUsuario(Integer idUsuario);
    List<PedidoEntity> findByEstado(String estado);
    List<PedidoEntity> findByActivoAndIdUsuario(Boolean activo, Integer idUsuario);
}
