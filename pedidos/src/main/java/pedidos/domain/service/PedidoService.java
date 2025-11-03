package pedidos.domain.service;

import pedidos.domain.model.DetallePedido;
import pedidos.domain.model.Pedido;
import pedidos.domain.repository.DetallePedidoRepository;
import pedidos.domain.repository.PedidoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final DetallePedidoRepository detallePedidoRepository;

    @Transactional
    public Pedido crear(Pedido pedido) {
        // Configurar valores por defecto
        pedido.setActivo(true);
        if (pedido.getEstado() == null || pedido.getEstado().isEmpty()) {
            pedido.setEstado("PENDIENTE");
        }
        pedido.setFechaCreacion(LocalDateTime.now());
        
        // Calcular total desde los detalles
        BigDecimal total = pedido.getDetalles().stream()
            .map(DetallePedido::getSubtotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        pedido.setTotal(total);
        
        // Guardar pedido
        Pedido pedidoGuardado = pedidoRepository.save(pedido);
        
        // Guardar detalles
        if (pedido.getDetalles() != null && !pedido.getDetalles().isEmpty()) {
            for (DetallePedido detalle : pedido.getDetalles()) {
                detalle.setIdPedido(pedidoGuardado.getIdPedido());
                detallePedidoRepository.save(detalle);
            }
        }
        
        return obtenerPorId(pedidoGuardado.getIdPedido());
    }

    public Pedido obtenerPorId(Integer id) {
        Pedido pedido = pedidoRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Pedido no encontrado con ID: " + id));
        
        // Cargar detalles
        List<DetallePedido> detalles = detallePedidoRepository.findByIdPedido(id);
        pedido.setDetalles(detalles);
        
        return pedido;
    }

    public List<Pedido> obtenerTodos() {
        List<Pedido> pedidos = pedidoRepository.findAll();
        pedidos.forEach(pedido -> {
            List<DetallePedido> detalles = detallePedidoRepository.findByIdPedido(pedido.getIdPedido());
            pedido.setDetalles(detalles);
        });
        return pedidos;
    }

    public List<Pedido> obtenerPorUsuario(Integer idUsuario) {
        List<Pedido> pedidos = pedidoRepository.findByIdUsuario(idUsuario);
        pedidos.forEach(pedido -> {
            List<DetallePedido> detalles = detallePedidoRepository.findByIdPedido(pedido.getIdPedido());
            pedido.setDetalles(detalles);
        });
        return pedidos;
    }

    public List<Pedido> obtenerPorEstado(String estado) {
        List<Pedido> pedidos = pedidoRepository.findByEstado(estado);
        pedidos.forEach(pedido -> {
            List<DetallePedido> detalles = detallePedidoRepository.findByIdPedido(pedido.getIdPedido());
            pedido.setDetalles(detalles);
        });
        return pedidos;
    }

    @Transactional
    public Pedido actualizarEstado(Integer id, String nuevoEstado) {
        Pedido pedido = pedidoRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Pedido no encontrado con ID: " + id));
        
        pedido.setEstado(nuevoEstado);
        pedidoRepository.save(pedido);
        
        return obtenerPorId(id);
    }

    @Transactional
    public void eliminar(Integer id) {
        if (!pedidoRepository.existsById(id)) {
            throw new RuntimeException("Pedido no encontrado con ID: " + id);
        }
        
        // Eliminar detalles primero
        detallePedidoRepository.deleteByIdPedido(id);
        
        // Eliminar pedido
        pedidoRepository.deleteById(id);
    }

    @Transactional
    public Pedido cancelar(Integer id) {
        return actualizarEstado(id, "CANCELADO");
    }
}
