package categorias.domain.model;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Modelo de Categoría de productos")
public class Categoria {

    @Schema(description = "ID único de la categoría", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Integer idCategoria;

    @Schema(description = "Nombre de la categoría", example = "Cuadernos", required = true)
    private String nombre;

    @Schema(description = "Descripción detallada de la categoría", example = "Cuadernos de diferentes tipos y tamaños")
    private String descripcion;

    @Schema(description = "Indica si la categoría está activa", example = "true", defaultValue = "true")
    private Boolean activo;
}

