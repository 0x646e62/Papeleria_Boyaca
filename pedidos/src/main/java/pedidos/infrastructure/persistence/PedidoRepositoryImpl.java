package pedidos.infrastructure.persistence;

import pedidos.domain.model.Pedido;
import pedidos.domain.repository.PedidoRepository;
import pedidos.infrastructure.persistence.entity.PedidoEntity;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class PedidoRepositoryImpl implements PedidoRepository {

    private final PedidoJpaRepository jpaRepository;

    @Override
    public Pedido save(Pedido pedido) {
        PedidoEntity entity = toEntity(pedido);
        PedidoEntity saved = jpaRepository.save(entity);
        return toDomain(saved);
    }

    @Override
    public Optional<Pedido> findById(Integer id) {
        return jpaRepository.findById(id).map(this::toDomain);
    }

    @Override
    public List<Pedido> findAll() {
        return jpaRepository.findAll().stream()
            .map(this::toDomain)
            .collect(Collectors.toList());
    }

    @Override
    public List<Pedido> findByIdUsuario(Integer idUsuario) {
        return jpaRepository.findByIdUsuario(idUsuario).stream()
            .map(this::toDomain)
            .collect(Collectors.toList());
    }

    @Override
    public List<Pedido> findByEstado(String estado) {
        return jpaRepository.findByEstado(estado).stream()
            .map(this::toDomain)
            .collect(Collectors.toList());
    }

    @Override
    public List<Pedido> findByActivoAndIdUsuario(Boolean activo, Integer idUsuario) {
        return jpaRepository.findByActivoAndIdUsuario(activo, idUsuario).stream()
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

    private Pedido toDomain(PedidoEntity entity) {
        return Pedido.builder()
            .idPedido(entity.getIdPedido())
            .idUsuario(entity.getIdUsuario())
            .total(entity.getTotal())
            .estado(entity.getEstado())
            .activo(entity.getActivo())
            .fechaCreacion(entity.getFechaCreacion())
            .build();
    }

    private PedidoEntity toEntity(Pedido domain) {
        return PedidoEntity.builder()
            .idPedido(domain.getIdPedido())
            .idUsuario(domain.getIdUsuario())
            .total(domain.getTotal())
            .estado(domain.getEstado())
            .activo(domain.getActivo())
            .fechaCreacion(domain.getFechaCreacion())
            .build();
    }
}
