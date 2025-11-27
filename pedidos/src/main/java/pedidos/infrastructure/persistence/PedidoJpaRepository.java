package pedidos.infrastructure.persistence;

import pedidos.infrastructure.persistence.entity.PedidoEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public interface PedidoJpaRepository extends JpaRepository<PedidoEntity, Integer> {
    List<PedidoEntity> findByIdUsuario(Integer idUsuario);
    List<PedidoEntity> findByEstado(String estado);
    List<PedidoEntity> findByActivoAndIdUsuario(Boolean activo, Integer idUsuario);

    @Query(value = "SELECT p.id_pedido, p.id_usuario, p.total, p.estado, p.activo, p.fecha_creacion, " +
           "u.nombre as usuario_nombre, u.telefono as usuario_telefono " +
           "FROM ms_pedidos.pedidos p " +
           "LEFT JOIN usuarios_service.usuarios u ON p.id_usuario = u.id_usuario " +
           "WHERE p.id_pedido = :idPedido", nativeQuery = true)
    Map<String, Object> findPedidoEnriquecidoById(@Param("idPedido") Integer idPedido);

    @Query(value = "SELECT p.id_pedido, p.id_usuario, p.total, p.estado, p.activo, p.fecha_creacion, " +
           "u.nombre as usuario_nombre, u.telefono as usuario_telefono " +
           "FROM ms_pedidos.pedidos p " +
           "LEFT JOIN usuarios_service.usuarios u ON p.id_usuario = u.id_usuario " +
           "ORDER BY p.fecha_creacion DESC", nativeQuery = true)
    List<Map<String, Object>> findAllPedidosEnriquecidos();

    @Query(value = "SELECT dp.id_detalle, dp.id_pedido, dp.id_producto, dp.cantidad, dp.subtotal, " +
           "pr.nombre as producto_nombre, dp.subtotal / dp.cantidad as precio_unitario " +
           "FROM ms_pedidos.detalles_pedido dp " +
           "LEFT JOIN ms_productos.productos pr ON dp.id_producto = pr.id_producto " +
           "WHERE dp.id_pedido = :idPedido", nativeQuery = true)
    List<Map<String, Object>> findDetallesEnriquecidosByIdPedido(@Param("idPedido") Integer idPedido);
}
