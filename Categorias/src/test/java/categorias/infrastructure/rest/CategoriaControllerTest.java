package categorias.infrastructure.rest;

import categorias.domain.model.Categoria;
import categorias.domain.service.CategoriaService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Tests Unitarios - CategoriaController")
class CategoriaControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private CategoriaService categoriaService;

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe crear una categoría y retornar 201")
    void testCrear_DebeRetornar201() throws Exception {
        Categoria categoria = Categoria.builder()
                .nombre("Papelería")
                .descripcion("Artículos de papelería")
                .activo(true)
                .build();

        Categoria categoriaSaved = Categoria.builder()
                .idCategoria(1)
                .nombre("Papelería")
                .descripcion("Artículos de papelería")
                .activo(true)
                .build();

        when(categoriaService.crear(any(Categoria.class))).thenReturn(categoriaSaved);

        mockMvc.perform(post("/api/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(categoria))
                        .with(csrf()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idCategoria").value(1))
                .andExpect(jsonPath("$.nombre").value("Papelería"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe actualizar una categoría y retornar 200")
    void testActualizar_DebeRetornar200() throws Exception {
        Categoria categoriaActualizada = Categoria.builder()
                .idCategoria(1)
                .nombre("Papelería Actualizada")
                .descripcion("Nueva descripción")
                .activo(true)
                .build();

        when(categoriaService.actualizar(anyInt(), any(Categoria.class))).thenReturn(categoriaActualizada);

        mockMvc.perform(put("/api/categorias/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(categoriaActualizada))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Papelería Actualizada"));
    }

    @Test
    @DisplayName("Debe obtener una categoría por ID y retornar 200")
    void testObtenerPorId_DebeRetornar200() throws Exception {
        Categoria categoria = Categoria.builder()
                .idCategoria(1)
                .nombre("Papelería")
                .descripcion("Artículos de papelería")
                .activo(true)
                .build();

        when(categoriaService.obtenerPorId(1)).thenReturn(categoria);

        mockMvc.perform(get("/api/categorias/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.idCategoria").value(1))
                .andExpect(jsonPath("$.nombre").value("Papelería"));
    }

    @Test
    @DisplayName("Debe obtener todas las categorías y retornar 200")
    void testObtenerTodas_DebeRetornar200() throws Exception {
        List<Categoria> categorias = Arrays.asList(
                Categoria.builder().idCategoria(1).nombre("Papelería").activo(true).build(),
                Categoria.builder().idCategoria(2).nombre("Oficina").activo(true).build()
        );

        when(categoriaService.obtenerTodas()).thenReturn(categorias);

        mockMvc.perform(get("/api/categorias"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(2));
    }

    @Test
    @DisplayName("Debe obtener categorías activas y retornar 200")
    void testObtenerActivas_DebeRetornar200() throws Exception {
        List<Categoria> categoriasActivas = Arrays.asList(
                Categoria.builder().idCategoria(1).nombre("Papelería").activo(true).build()
        );

        when(categoriaService.obtenerActivas()).thenReturn(categoriasActivas);

        mockMvc.perform(get("/api/categorias/activas"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].activo").value(true));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe eliminar una categoría y retornar 204")
    void testEliminar_DebeRetornar204() throws Exception {
        doNothing().when(categoriaService).eliminar(1);

        mockMvc.perform(delete("/api/categorias/1")
                        .with(csrf()))
                .andExpect(status().isNoContent());
    }
}
