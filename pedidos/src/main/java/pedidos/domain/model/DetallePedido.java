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
@Schema(description = "Modelo de Detalle de Pedido")
public class DetallePedido {

    @Schema(description = "ID único del detalle", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Integer idDetalle;

    @Schema(description = "ID del pedido al que pertenece", example = "1")
    private Integer idPedido;

    @Schema(description = "ID del producto", example = "1", required = true)
    private Integer idProducto;

    @Schema(description = "Cantidad de productos", example = "2", required = true)
    private Integer cantidad;

    @Schema(description = "Precio unitario del producto", example = "15000.00", required = true)
    private BigDecimal precioUnitario;

    @Schema(description = "Subtotal del detalle (cantidad × precioUnitario)", example = "30000.00", accessMode = Schema.AccessMode.READ_ONLY)
    private BigDecimal subtotal;

    /**
     * Calcula el subtotal multiplicando cantidad por precioUnitario
     */
    public BigDecimal calcularSubtotal() {
        if (cantidad != null && precioUnitario != null) {
            return precioUnitario.multiply(BigDecimal.valueOf(cantidad));
        }
        return BigDecimal.ZERO;
    }
}
