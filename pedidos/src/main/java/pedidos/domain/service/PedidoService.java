package pedidos.domain.service;

import pedidos.domain.model.DetallePedido;
import pedidos.domain.model.DetallePedidoEnriquecido;
import pedidos.domain.model.Pedido;
import pedidos.domain.model.PedidoEnriquecido;
import pedidos.domain.repository.DetallePedidoRepository;
import pedidos.domain.repository.PedidoRepository;
import pedidos.infrastructure.persistence.PedidoJpaRepository;
import pedidos.infrastructure.client.N8nClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final DetallePedidoRepository detallePedidoRepository;
    private final PedidoJpaRepository pedidoJpaRepository;
    private final N8nClient n8nClient;

    @Transactional
    public Pedido crear(Pedido pedido) {
        // Configurar valores por defecto
        pedido.setActivo(true);
        if (pedido.getEstado() == null || pedido.getEstado().isEmpty()) {
            pedido.setEstado("PENDIENTE");
        }
        pedido.setFechaCreacion(LocalDateTime.now());
        
        // Calcular subtotales y total
        BigDecimal total = BigDecimal.ZERO;
        if (pedido.getDetalles() != null && !pedido.getDetalles().isEmpty()) {
            for (DetallePedido detalle : pedido.getDetalles()) {
                BigDecimal subtotal = detalle.calcularSubtotal();
                detalle.setSubtotal(subtotal);
                total = total.add(subtotal);
            }
        }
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
        
        Pedido pedidoCompleto = obtenerPorId(pedidoGuardado.getIdPedido());
        
        // Intentar enviar notificación a WhatsApp Business vía QA-n8n
        try {
            PedidoEnriquecido pedidoEnriquecido = obtenerPedidoEnriquecido(pedidoCompleto.getIdPedido());
            n8nClient.notificar(pedidoEnriquecido);
            log.info("✅ Notificación WhatsApp enviada para pedido #{}", pedidoCompleto.getIdPedido());
        } catch (Exception e) {
            log.warn("⚠️ No se pudo enviar notificación WhatsApp para pedido #{} - Usar dashboard: {}", 
                     pedidoCompleto.getIdPedido(), e.getMessage());
            // No fallar la creación del pedido, el encargado puede usar el dashboard
        }
        
        return pedidoCompleto;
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

    public PedidoEnriquecido obtenerPedidoEnriquecido(Integer id) {
        Map<String, Object> pedidoData = pedidoJpaRepository.findPedidoEnriquecidoById(id);
        if (pedidoData == null) {
            throw new RuntimeException("Pedido no encontrado con ID: " + id);
        }

        List<Map<String, Object>> detallesData = pedidoJpaRepository.findDetallesEnriquecidosByIdPedido(id);

        return mapToPedidoEnriquecido(pedidoData, detallesData);
    }

    public List<PedidoEnriquecido> obtenerTodosPedidosEnriquecidos() {
        List<Map<String, Object>> pedidosData = pedidoJpaRepository.findAllPedidosEnriquecidos();

        return pedidosData.stream()
            .map(pedidoData -> {
                Integer idPedido = (Integer) pedidoData.get("id_pedido");
                List<Map<String, Object>> detallesData = pedidoJpaRepository.findDetallesEnriquecidosByIdPedido(idPedido);
                return mapToPedidoEnriquecido(pedidoData, detallesData);
            })
            .collect(Collectors.toList());
    }

    private PedidoEnriquecido mapToPedidoEnriquecido(Map<String, Object> pedidoData, List<Map<String, Object>> detallesData) {
        List<DetallePedidoEnriquecido> detalles = detallesData.stream()
            .<DetallePedidoEnriquecido>map(this::mapToDetalleEnriquecido)
            .collect(Collectors.toList());

        return PedidoEnriquecido.builder()
            .idPedido((Integer) pedidoData.get("id_pedido"))
            .idUsuario((Integer) pedidoData.get("id_usuario"))
            .usuarioNombre((String) pedidoData.get("usuario_nombre"))
            .total((BigDecimal) pedidoData.get("total"))
            .estado((String) pedidoData.get("estado"))
            .activo((Boolean) pedidoData.get("activo"))
            .fechaCreacion(((Timestamp) pedidoData.get("fecha_creacion")).toLocalDateTime())
            .detalles(detalles)
            .build();
    }

    private DetallePedidoEnriquecido mapToDetalleEnriquecido(Map<String, Object> detalleData) {
        return DetallePedidoEnriquecido.builder()
            .idDetalle((Integer) detalleData.get("id_detalle"))
            .idPedido((Integer) detalleData.get("id_pedido"))
            .idProducto((Integer) detalleData.get("id_producto"))
            .producto((String) detalleData.get("producto_nombre"))
            .cantidad((Integer) detalleData.get("cantidad"))
            .precioUnitario((BigDecimal) detalleData.get("precio_unitario"))
            .subtotal((BigDecimal) detalleData.get("subtotal"))
            .build();
    }
}
