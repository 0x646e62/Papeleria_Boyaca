package pedidos.infrastructure.persistence;

import pedidos.infrastructure.persistence.entity.DetallePedidoEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DetallePedidoJpaRepository extends JpaRepository<DetallePedidoEntity, Integer> {
    List<DetallePedidoEntity> findByIdPedido(Integer idPedido);
    void deleteByIdPedido(Integer idPedido);
}
