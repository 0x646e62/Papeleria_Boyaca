package categorias.integration;

import categorias.domain.model.Categoria;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
@DisplayName("Tests de Integración - API Categorias")
class CategoriaIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe crear una categoría y retornarla con ID")
    void testCrearCategoria() throws Exception {
        Categoria categoria = Categoria.builder()
                .nombre("Papelería")
                .descripcion("Artículos de papelería")
                .activo(true)
                .build();

        mockMvc.perform(post("/api/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(categoria)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idCategoria").exists())
                .andExpect(jsonPath("$.nombre").value("Papelería"))
                .andExpect(jsonPath("$.activo").value(true));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe actualizar una categoría existente")
    void testActualizarCategoria() throws Exception {
        // Crear primero
        Categoria categoria = Categoria.builder()
                .nombre("Papelería")
                .descripcion("Descripción original")
                .activo(true)
                .build();

        MvcResult createResult = mockMvc.perform(post("/api/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(categoria)))
                .andExpect(status().isCreated())
                .andReturn();

        Categoria created = objectMapper.readValue(
                createResult.getResponse().getContentAsString(),
                Categoria.class
        );

        // Actualizar
        created.setNombre("Papelería Actualizada");
        created.setDescripcion("Nueva descripción");

        mockMvc.perform(put("/api/categorias/" + created.getIdCategoria())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(created)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Papelería Actualizada"))
                .andExpect(jsonPath("$.descripcion").value("Nueva descripción"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe obtener una categoría por ID")
    void testObtenerCategoriaPorId() throws Exception {
        // Crear primero
        Categoria categoria = Categoria.builder()
                .nombre("Oficina")
                .descripcion("Artículos de oficina")
                .activo(true)
                .build();

        MvcResult createResult = mockMvc.perform(post("/api/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(categoria)))
                .andExpect(status().isCreated())
                .andReturn();

        Categoria created = objectMapper.readValue(
                createResult.getResponse().getContentAsString(),
                Categoria.class
        );

        // Obtener por ID
        mockMvc.perform(get("/api/categorias/" + created.getIdCategoria()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.idCategoria").value(created.getIdCategoria()))
                .andExpect(jsonPath("$.nombre").value("Oficina"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe listar todas las categorías")
    void testListarTodasLasCategorias() throws Exception {
        // Crear dos categorías
        Categoria cat1 = Categoria.builder().nombre("Papelería").activo(true).build();
        Categoria cat2 = Categoria.builder().nombre("Oficina").activo(true).build();

        mockMvc.perform(post("/api/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(cat1)))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(cat2)))
                .andExpect(status().isCreated());

        // Listar todas
        mockMvc.perform(get("/api/categorias"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(2));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe listar solo categorías activas")
    void testListarCategoriasActivas() throws Exception {
        // Crear categoría activa
        Categoria categoriaActiva = Categoria.builder()
                .nombre("Papelería")
                .activo(true)
                .build();

        mockMvc.perform(post("/api/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(categoriaActiva)))
                .andExpect(status().isCreated());

        // Listar activas
        mockMvc.perform(get("/api/categorias/activas"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].activo").value(true));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe eliminar una categoría existente")
    void testEliminarCategoria() throws Exception {
        // Crear primero
        Categoria categoria = Categoria.builder()
                .nombre("Temporal")
                .activo(true)
                .build();

        MvcResult createResult = mockMvc.perform(post("/api/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(categoria)))
                .andExpect(status().isCreated())
                .andReturn();

        Categoria created = objectMapper.readValue(
                createResult.getResponse().getContentAsString(),
                Categoria.class
        );

        // Eliminar
        mockMvc.perform(delete("/api/categorias/" + created.getIdCategoria()))
                .andExpect(status().isNoContent());
    }
}
