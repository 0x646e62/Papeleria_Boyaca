package pedidos.domain.model;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Modelo de Pedido Enriquecido con información de usuario y productos")
public class PedidoEnriquecido {

    @Schema(description = "ID único del pedido", example = "1")
    private Integer idPedido;

    @Schema(description = "ID del usuario que realiza el pedido", example = "1")
    private Integer idUsuario;

    @Schema(description = "Nombre del usuario", example = "Juan Pérez")
    private String usuarioNombre;

    @Schema(description = "Teléfono del usuario", example = "573001234567")
    private String usuarioTelefono;

    @Schema(description = "Total del pedido", example = "150000.00")
    private BigDecimal total;

    @Schema(description = "Estado del pedido", example = "PENDIENTE")
    private String estado;

    @Schema(description = "Indica si el pedido está activo", example = "true")
    private Boolean activo;

    @Schema(description = "Fecha de creación del pedido")
    private LocalDateTime fechaCreacion;

    @Schema(description = "Lista de detalles del pedido con información de productos")
    private List<DetallePedidoEnriquecido> detalles;
}
