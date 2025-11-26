package productos.infrastructure.rest;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import productos.domain.model.Producto;
import productos.domain.service.ProductoService;
import productos.infrastructure.config.JwtConfig;
import productos.infrastructure.config.SecurityConfig;
import productos.infrastructure.security.JwtAuthenticationFilter;
import productos.infrastructure.security.JwtTokenValidator;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ProductoController.class)
@Import({JwtConfig.class, JwtTokenValidator.class, JwtAuthenticationFilter.class, SecurityConfig.class})
@ActiveProfiles("test")
@DisplayName("Tests Unitarios - ProductoController")
class ProductoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private ProductoService productoService;

    private Producto productoTest;

    @BeforeEach
    void setUp() {
        productoTest = Producto.builder()
                .idProducto(1)
                .nombre("Cuaderno Norma")
                .descripcion("Cuaderno 100 hojas")
                .precio(new BigDecimal("15000.00"))
                .stock(50)
                .imagenUrl("https://example.com/cuaderno.jpg")
                .idCategoria(1)
                .activo(true)
                .fechaCreacion(LocalDateTime.now())
                .build();
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe crear un producto y retornar 201")
    void testCrearProducto_DebeRetornar201() throws Exception {
        when(productoService.crear(any(Producto.class))).thenReturn(productoTest);

        mockMvc.perform(post("/api/productos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(productoTest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idProducto").value(1))
                .andExpect(jsonPath("$.nombre").value("Cuaderno Norma"))
                .andExpect(jsonPath("$.precio").value(15000.00))
                .andExpect(jsonPath("$.stock").value(50));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe actualizar un producto y retornar 200")
    void testActualizarProducto_DebeRetornar200() throws Exception {
        Producto productoActualizado = Producto.builder()
                .idProducto(1)
                .nombre("Cuaderno Norma Actualizado")
                .descripcion("Cuaderno 200 hojas")
                .precio(new BigDecimal("18000.00"))
                .stock(30)
                .imagenUrl("https://example.com/cuaderno-nuevo.jpg")
                .idCategoria(1)
                .activo(true)
                .fechaCreacion(LocalDateTime.now())
                .build();

        when(productoService.actualizar(eq(1), any(Producto.class))).thenReturn(productoActualizado);

        mockMvc.perform(put("/api/productos/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(productoActualizado)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Cuaderno Norma Actualizado"))
                .andExpect(jsonPath("$.precio").value(18000.00));
    }

    @Test
    @DisplayName("Debe obtener un producto por ID y retornar 200")
    void testObtenerProductoPorId_DebeRetornar200() throws Exception {
        when(productoService.obtenerPorId(1)).thenReturn(productoTest);

        mockMvc.perform(get("/api/productos/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.idProducto").value(1))
                .andExpect(jsonPath("$.nombre").value("Cuaderno Norma"));
    }

    @Test
    @DisplayName("Debe listar todos los productos y retornar 200")
    void testListarTodosLosProductos_DebeRetornar200() throws Exception {
        List<Producto> productos = Arrays.asList(productoTest);
        when(productoService.obtenerTodos()).thenReturn(productos);

        mockMvc.perform(get("/api/productos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].nombre").value("Cuaderno Norma"));
    }

    @Test
    @DisplayName("Debe listar productos activos y retornar 200")
    void testListarProductosActivos_DebeRetornar200() throws Exception {
        List<Producto> productos = Arrays.asList(productoTest);
        when(productoService.obtenerActivos()).thenReturn(productos);

        mockMvc.perform(get("/api/productos/activos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].activo").value(true));
    }

    @Test
    @DisplayName("Debe listar productos por categoría y retornar 200")
    void testListarProductosPorCategoria_DebeRetornar200() throws Exception {
        List<Producto> productos = Arrays.asList(productoTest);
        when(productoService.obtenerPorCategoria(1)).thenReturn(productos);

        mockMvc.perform(get("/api/productos/categoria/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].idCategoria").value(1));
    }

    @Test
    @DisplayName("Debe listar productos activos por categoría y retornar 200")
    void testListarProductosActivosPorCategoria_DebeRetornar200() throws Exception {
        List<Producto> productos = Arrays.asList(productoTest);
        when(productoService.obtenerActivosPorCategoria(1)).thenReturn(productos);

        mockMvc.perform(get("/api/productos/activos/categoria/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].activo").value(true))
                .andExpect(jsonPath("$[0].idCategoria").value(1));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe actualizar stock y retornar 200")
    void testActualizarStock_DebeRetornar200() throws Exception {
        Producto productoConNuevoStock = Producto.builder()
                .idProducto(1)
                .nombre("Cuaderno Norma")
                .descripcion("Cuaderno 100 hojas")
                .precio(new BigDecimal("15000.00"))
                .stock(75)
                .imagenUrl("https://example.com/cuaderno.jpg")
                .idCategoria(1)
                .activo(true)
                .fechaCreacion(LocalDateTime.now())
                .build();

        when(productoService.actualizarStock(1, 75)).thenReturn(productoConNuevoStock);

        mockMvc.perform(patch("/api/productos/1/stock")
                .param("stock", "75"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stock").value(75));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    @DisplayName("Debe eliminar producto y retornar 204")
    void testEliminarProducto_DebeRetornar204() throws Exception {
        mockMvc.perform(delete("/api/productos/1"))
                .andExpect(status().isNoContent());
    }
}
