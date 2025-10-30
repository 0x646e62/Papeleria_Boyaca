package pedidos.domain.repository;

import pedidos.domain.model.DetallePedido;
import java.util.List;
import java.util.Optional;

public interface DetallePedidoRepository {
    DetallePedido save(DetallePedido detalle);
    Optional<DetallePedido> findById(Integer id);
    List<DetallePedido> findAll();
    List<DetallePedido> findByIdPedido(Integer idPedido);
    void deleteById(Integer id);
    void deleteByIdPedido(Integer idPedido);
    boolean existsById(Integer id);
}
