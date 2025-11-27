package pedidos.domain.model;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Modelo de Detalle de Pedido Enriquecido con información del producto")
public class DetallePedidoEnriquecido {

    @Schema(description = "ID único del detalle", example = "1")
    private Integer idDetalle;

    @Schema(description = "ID del pedido al que pertenece", example = "1")
    private Integer idPedido;

    @Schema(description = "ID del producto", example = "1")
    private Integer idProducto;

    @Schema(description = "Nombre del producto", example = "Arroz Diana 500g")
    private String producto;

    @Schema(description = "Cantidad de productos", example = "2")
    private Integer cantidad;

    @Schema(description = "Precio unitario del producto", example = "15000.00")
    private BigDecimal precioUnitario;

    @Schema(description = "Subtotal del detalle", example = "30000.00")
    private BigDecimal subtotal;
}
