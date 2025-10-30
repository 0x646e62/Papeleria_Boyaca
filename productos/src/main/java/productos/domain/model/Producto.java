package productos.domain.model;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Modelo de Producto")
public class Producto {

    @Schema(description = "ID único del producto", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Integer idProducto;

    @Schema(description = "Nombre del producto", example = "Cuaderno Norma 100 hojas", required = true)
    private String nombre;

    @Schema(description = "Descripción detallada del producto", example = "Cuaderno universitario con espiral de 100 hojas rayadas")
    private String descripcion;

    @Schema(description = "Precio del producto", example = "15000.00", required = true)
    private BigDecimal precio;

    @Schema(description = "Cantidad en stock disponible", example = "50", required = true)
    private Integer stock;

    @Schema(description = "URL de la imagen del producto", example = "https://example.com/imagen.jpg")
    private String imagenUrl;

    @Schema(description = "ID de la categoría a la que pertenece el producto", example = "1", required = true)
    private Integer idCategoria;

    @Schema(description = "Indica si el producto está activo", example = "true", defaultValue = "true")
    private Boolean activo;

    @Schema(description = "Fecha de creación del producto", accessMode = Schema.AccessMode.READ_ONLY)
    private LocalDateTime fechaCreacion;
}
