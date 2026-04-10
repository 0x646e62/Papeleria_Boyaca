package productos.infrastructure.client;

import lombok.Data;

@Data
public class SubcategoriaResponse {
    private Integer idSubcategoria;
    private String nombre;
    private String descripcion;
    private Boolean activo;
    private Integer idCategoria;
}
