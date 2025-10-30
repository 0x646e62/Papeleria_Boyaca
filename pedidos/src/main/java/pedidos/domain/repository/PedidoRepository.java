package pedidos.domain.repository;

import pedidos.domain.model.Pedido;
import java.util.List;
import java.util.Optional;

public interface PedidoRepository {
    Pedido save(Pedido pedido);
    Optional<Pedido> findById(Integer id);
    List<Pedido> findAll();
    List<Pedido> findByIdUsuario(Integer idUsuario);
    List<Pedido> findByEstado(String estado);
    List<Pedido> findByActivoAndIdUsuario(Boolean activo, Integer idUsuario);
    void deleteById(Integer id);
    boolean existsById(Integer id);
}
