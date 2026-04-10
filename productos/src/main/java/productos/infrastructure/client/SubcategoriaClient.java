package productos.infrastructure.client;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

@Component
@RequiredArgsConstructor
public class SubcategoriaClient {

    private final RestTemplate restTemplate;

    // ✅ Cambia el puerto si tu ms-categorias usa otro
    private static final String BASE_URL = "http://ms-categorias:8081/api/subcategorias/";

    public SubcategoriaResponse obtenerSubcategoria(Integer idSubcategoria) {
        try {
            return restTemplate.getForObject(BASE_URL + idSubcategoria, SubcategoriaResponse.class);
        } catch (RestClientException e) {
            throw new RuntimeException("Error consultando la subcategoría con ID: " + idSubcategoria);
        }
    }
}
