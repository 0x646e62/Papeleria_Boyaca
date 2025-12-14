package pedidos.infrastructure.client;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import pedidos.domain.model.PedidoEnriquecido;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Cliente HTTP para comunicarse con el servicio QA-n8n
 * usando autenticación INTERNAL_TOKEN.
 */
@Slf4j
@Component
public class N8nClient {

    @Value("${n8n.service.url}")
    private String n8nServiceUrl;

    @Value("${internal.token}")
    private String internalToken;

    private final RestTemplate restTemplate = new RestTemplate();

    /**
     * Envía notificación de nuevo pedido a QA-n8n para que lo envíe a WhatsApp Business.
     * 
     * @param pedido El pedido enriquecido con información de usuario y productos
     * @throws Exception si hay error en la comunicación con QA-n8n
     */
    public void notificar(PedidoEnriquecido pedido) throws Exception {
        HttpHeaders headers = new HttpHeaders();
        headers.set("X-Internal-Token", internalToken);
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> notificacion = buildNotificacion(pedido);
        HttpEntity<Map<String, Object>> request = new HttpEntity<>(notificacion, headers);

        log.info("Enviando notificación a QA-n8n para pedido #{}", pedido.getIdPedido());
        
        restTemplate.postForEntity(
            n8nServiceUrl + "/notificar",
            request,
            String.class
        );
    }

    /**
     * Construye el payload de notificación en el formato esperado por QA-n8n.
     */
    private Map<String, Object> buildNotificacion(PedidoEnriquecido pedido) {
        Map<String, Object> notificacion = new HashMap<>();
        notificacion.put("idPedido", pedido.getIdPedido());
        notificacion.put("idUsuario", pedido.getIdUsuario());
        notificacion.put("usuarioNombre", pedido.getUsuarioNombre());
        notificacion.put("usuarioTelefono", "0000000000"); // Placeholder - el teléfono se obtiene desde otra tabla
        notificacion.put("estado", pedido.getEstado());
        notificacion.put("total", pedido.getTotal());
        
        // Mapear detalles del pedido
        List<Map<String, Object>> detalles = pedido.getDetalles().stream()
            .map(detalle -> {
                Map<String, Object> detalleMap = new HashMap<>();
                detalleMap.put("producto", detalle.getProducto() != null ? detalle.getProducto() : "Producto #" + detalle.getIdProducto());
                detalleMap.put("cantidad", detalle.getCantidad());
                detalleMap.put("precioUnitario", detalle.getPrecioUnitario());
                detalleMap.put("subtotal", detalle.getSubtotal());
                return detalleMap;
            })
            .collect(Collectors.toList());
        
        notificacion.put("detalles", detalles);
        
        return notificacion;
    }
}
