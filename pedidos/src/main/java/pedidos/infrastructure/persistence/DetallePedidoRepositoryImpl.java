package pedidos.infrastructure.persistence;

import pedidos.domain.model.DetallePedido;
import pedidos.domain.repository.DetallePedidoRepository;
import pedidos.infrastructure.persistence.entity.DetallePedidoEntity;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class DetallePedidoRepositoryImpl implements DetallePedidoRepository {

    private final DetallePedidoJpaRepository jpaRepository;

    @Override
    public DetallePedido save(DetallePedido detalle) {
        DetallePedidoEntity entity = toEntity(detalle);
        DetallePedidoEntity saved = jpaRepository.save(entity);
        return toDomain(saved);
    }

    @Override
    public Optional<DetallePedido> findById(Integer id) {
        return jpaRepository.findById(id).map(this::toDomain);
    }

    @Override
    public List<DetallePedido> findAll() {
        return jpaRepository.findAll().stream()
            .map(this::toDomain)
            .collect(Collectors.toList());
    }

    @Override
    public List<DetallePedido> findByIdPedido(Integer idPedido) {
        return jpaRepository.findByIdPedido(idPedido).stream()
            .map(this::toDomain)
            .collect(Collectors.toList());
    }

    @Override
    public void deleteById(Integer id) {
        jpaRepository.deleteById(id);
    }

    @Override
    public void deleteByIdPedido(Integer idPedido) {
        jpaRepository.deleteByIdPedido(idPedido);
    }

    @Override
    public boolean existsById(Integer id) {
        return jpaRepository.existsById(id);
    }

    private DetallePedido toDomain(DetallePedidoEntity entity) {
        return DetallePedido.builder()
            .idDetalle(entity.getIdDetalle())
            .idPedido(entity.getIdPedido())
            .idProducto(entity.getIdProducto())
            .cantidad(entity.getCantidad())
            .precioUnitario(entity.getPrecioUnitario())
            .subtotal(entity.getSubtotal())
            .build();
    }

    private DetallePedidoEntity toEntity(DetallePedido domain) {
        return DetallePedidoEntity.builder()
            .idDetalle(domain.getIdDetalle())
            .idPedido(domain.getIdPedido())
            .idProducto(domain.getIdProducto())
            .cantidad(domain.getCantidad())
            .precioUnitario(domain.getPrecioUnitario())
            .subtotal(domain.getSubtotal())
            .build();
    }
}
