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
@Schema(description = "Modelo de Pedido")
public class Pedido {

    @Schema(description = "ID único del pedido", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Integer idPedido;

    @Schema(description = "ID del usuario que realiza el pedido", example = "1", required = true)
    private Integer idUsuario;

    @Schema(description = "Total del pedido", example = "150000.00", accessMode = Schema.AccessMode.READ_ONLY)
    private BigDecimal total;

    @Schema(description = "Estado del pedido", example = "PENDIENTE", allowableValues = {"PENDIENTE", "PROCESANDO", "ENVIADO", "ENTREGADO", "CANCELADO"})
    private String estado;

    @Schema(description = "Indica si el pedido está activo", example = "true", defaultValue = "true")
    private Boolean activo;

    @Schema(description = "Fecha de creación del pedido", accessMode = Schema.AccessMode.READ_ONLY)
    private LocalDateTime fechaCreacion;

    @Schema(description = "Lista de detalles del pedido")
    private List<DetallePedido> detalles;
}
