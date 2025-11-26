package productos.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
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
import productos.domain.model.Producto;
import productos.domain.repository.ProductoRepository;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
@DisplayName("Tests de Integración - API Productos")
class ProductoIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ProductoRepository productoRepository;

    private Producto productoTest;

    @BeforeEach
    void setUp() {
        productoTest = Producto.builder()
                .nombre("Cuaderno Norma")
                .descripcion("Cuaderno 100 hojas")
                .precio(new BigDecimal("15000.00"))
                .stock(50)
                .imagenUrl("https://example.com/cuaderno.jpg")
                .idCategoria(1)
                .build();
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe crear un producto correctamente")
    void testCrearProducto_FlujoCorrecto() throws Exception {
        mockMvc.perform(post("/api/productos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(productoTest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idProducto").isNumber())
                .andExpect(jsonPath("$.nombre").value("Cuaderno Norma"))
                .andExpect(jsonPath("$.precio").value(15000.00))
                .andExpect(jsonPath("$.activo").value(true))
                .andExpect(jsonPath("$.fechaCreacion").exists());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe listar todos los productos")
    void testListarTodosLosProductos() throws Exception {
        Producto producto1 = Producto.builder()
                .nombre("Lapicero Azul")
                .precio(new BigDecimal("2000.00"))
                .stock(100)
                .idCategoria(2)
                .build();

        Producto producto2 = Producto.builder()
                .nombre("Borrador")
                .precio(new BigDecimal("1500.00"))
                .stock(200)
                .idCategoria(2)
                .build();

        mockMvc.perform(post("/api/productos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(producto1)))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/productos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(producto2)))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/productos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(2));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe obtener un producto por ID")
    void testObtenerProductoPorId() throws Exception {
        String response = mockMvc.perform(post("/api/productos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(productoTest)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Producto created = objectMapper.readValue(response, Producto.class);

        mockMvc.perform(get("/api/productos/" + created.getIdProducto()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.idProducto").value(created.getIdProducto()))
                .andExpect(jsonPath("$.nombre").value("Cuaderno Norma"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe actualizar un producto existente")
    void testActualizarProducto() throws Exception {
        String response = mockMvc.perform(post("/api/productos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(productoTest)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Producto created = objectMapper.readValue(response, Producto.class);
        created.setNombre("Cuaderno Norma Actualizado");
        created.setPrecio(new BigDecimal("18000.00"));

        mockMvc.perform(put("/api/productos/" + created.getIdProducto())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(created)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Cuaderno Norma Actualizado"))
                .andExpect(jsonPath("$.precio").value(18000.00));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe eliminar un producto")
    void testEliminarProducto() throws Exception {
        String response = mockMvc.perform(post("/api/productos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(productoTest)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Producto created = objectMapper.readValue(response, Producto.class);

        mockMvc.perform(delete("/api/productos/" + created.getIdProducto()))
                .andExpect(status().isNoContent());

        assertThat(productoRepository.existsById(created.getIdProducto())).isFalse();
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe filtrar productos activos")
    void testFiltrarProductosActivos() throws Exception {
        Producto producto1 = Producto.builder()
                .nombre("Producto Activo")
                .precio(new BigDecimal("5000.00"))
                .stock(10)
                .idCategoria(1)
                .activo(true)
                .build();

        mockMvc.perform(post("/api/productos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(producto1)))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/productos/activos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].activo").value(true));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe filtrar productos por categoría")
    void testFiltrarProductosPorCategoria() throws Exception {
        Producto producto1 = Producto.builder()
                .nombre("Producto Cat 1")
                .precio(new BigDecimal("5000.00"))
                .stock(10)
                .idCategoria(1)
                .build();

        Producto producto2 = Producto.builder()
                .nombre("Producto Cat 2")
                .precio(new BigDecimal("6000.00"))
                .stock(20)
                .idCategoria(2)
                .build();

        mockMvc.perform(post("/api/productos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(producto1)))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/productos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(producto2)))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/productos/categoria/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].idCategoria").value(1));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe actualizar stock de producto")
    void testActualizarStock() throws Exception {
        String response = mockMvc.perform(post("/api/productos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(productoTest)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        Producto created = objectMapper.readValue(response, Producto.class);

        mockMvc.perform(patch("/api/productos/" + created.getIdProducto() + "/stock")
                .param("stock", "75"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stock").value(75));
    }
}
