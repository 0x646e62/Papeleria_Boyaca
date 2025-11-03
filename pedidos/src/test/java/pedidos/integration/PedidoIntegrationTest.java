package pedidos.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import pedidos.domain.model.DetallePedido;
import pedidos.domain.model.Pedido;
import pedidos.domain.repository.DetallePedidoRepository;
import pedidos.domain.repository.PedidoRepository;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Tests de integración completos
 * Verifica el funcionamiento end-to-end con base de datos real (H2 en memoria)
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@WithMockUser(username = "test-user", roles = {"USER"})
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
@DisplayName("Tests de Integración - API Pedidos")
class PedidoIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private DetallePedidoRepository detallePedidoRepository;

    private static Integer pedidoIdCreado;

    @Test
    @DisplayName("Integration: Flujo completo - Crear, Obtener, Actualizar y Eliminar pedido")
    @Transactional
    void testFlujoCompletoCRUD() throws Exception {
        // 1. CREAR PEDIDO
        DetallePedido detalle1 = DetallePedido.builder()
                .idProducto(101)
                .cantidad(2)
                .subtotal(new BigDecimal("30000.00"))
                .build();

        DetallePedido detalle2 = DetallePedido.builder()
                .idProducto(102)
                .cantidad(1)
                .subtotal(new BigDecimal("25000.00"))
                .build();

        Pedido pedidoNuevo = Pedido.builder()
                .idUsuario(1)
                .detalles(Arrays.asList(detalle1, detalle2))
                .build();

        String responseCrear = mockMvc.perform(post("/api/pedidos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(pedidoNuevo)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idPedido").exists())
                .andExpect(jsonPath("$.total").value(55000.00))
                .andExpect(jsonPath("$.estado").value("PENDIENTE"))
                .andExpect(jsonPath("$.activo").value(true))
                .andExpect(jsonPath("$.detalles", hasSize(2)))
                .andReturn()
                .getResponse()
                .getContentAsString();

        Pedido pedidoCreado = objectMapper.readValue(responseCrear, Pedido.class);
        pedidoIdCreado = pedidoCreado.getIdPedido();

        // Verificar en base de datos
        assertTrue(pedidoRepository.existsById(pedidoIdCreado));
        Pedido pedidoDB = pedidoRepository.findById(pedidoIdCreado).orElseThrow();
        assertEquals(new BigDecimal("55000.00"), pedidoDB.getTotal());

        // 2. OBTENER PEDIDO POR ID
        mockMvc.perform(get("/api/pedidos/" + pedidoIdCreado))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.idPedido").value(pedidoIdCreado))
                .andExpect(jsonPath("$.detalles", hasSize(2)));

        // 3. ACTUALIZAR ESTADO
        mockMvc.perform(patch("/api/pedidos/" + pedidoIdCreado + "/estado")
                        .param("estado", "PROCESANDO"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("PROCESANDO"));

        // Verificar actualización en BD
        Pedido pedidoActualizado = pedidoRepository.findById(pedidoIdCreado).orElseThrow();
        assertEquals("PROCESANDO", pedidoActualizado.getEstado());

        // 4. CANCELAR PEDIDO
        mockMvc.perform(patch("/api/pedidos/" + pedidoIdCreado + "/cancelar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("CANCELADO"));

        // 5. ELIMINAR PEDIDO
        mockMvc.perform(delete("/api/pedidos/" + pedidoIdCreado))
                .andExpect(status().isNoContent());

        // Verificar eliminación
        assertFalse(pedidoRepository.existsById(pedidoIdCreado));
    }

    @Test
    @DisplayName("Integration: Listar todos los pedidos")
    void testListarTodosPedidos() throws Exception {
        // Crear múltiples pedidos
        crearPedidoDePrueba(1, "PENDIENTE", new BigDecimal("50000.00"));
        crearPedidoDePrueba(2, "PROCESANDO", new BigDecimal("75000.00"));
        crearPedidoDePrueba(1, "ENVIADO", new BigDecimal("30000.00"));

        // Listar todos
        mockMvc.perform(get("/api/pedidos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[*].estado", containsInAnyOrder("PENDIENTE", "PROCESANDO", "ENVIADO")));

        // Verificar en BD
        List<Pedido> pedidosDB = pedidoRepository.findAll();
        assertEquals(3, pedidosDB.size());
    }

    @Test
    @DisplayName("Integration: Filtrar pedidos por usuario")
    void testFiltrarPorUsuario() throws Exception {
        // Crear pedidos para diferentes usuarios
        crearPedidoDePrueba(1, "PENDIENTE", new BigDecimal("50000.00"));
        crearPedidoDePrueba(1, "PROCESANDO", new BigDecimal("75000.00"));
        crearPedidoDePrueba(2, "ENVIADO", new BigDecimal("30000.00"));

        // Filtrar por usuario 1
        mockMvc.perform(get("/api/pedidos/usuario/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[*].idUsuario", everyItem(is(1))));

        // Filtrar por usuario 2
        mockMvc.perform(get("/api/pedidos/usuario/2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].idUsuario").value(2));
    }

    @Test
    @DisplayName("Integration: Filtrar pedidos por estado")
    void testFiltrarPorEstado() throws Exception {
        // Crear pedidos con diferentes estados
        crearPedidoDePrueba(1, "PENDIENTE", new BigDecimal("50000.00"));
        crearPedidoDePrueba(2, "PENDIENTE", new BigDecimal("75000.00"));
        crearPedidoDePrueba(3, "PROCESANDO", new BigDecimal("30000.00"));

        // Filtrar por PENDIENTE
        mockMvc.perform(get("/api/pedidos/estado/PENDIENTE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[*].estado", everyItem(is("PENDIENTE"))));

        // Filtrar por PROCESANDO
        mockMvc.perform(get("/api/pedidos/estado/PROCESANDO"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].estado").value("PROCESANDO"));
    }

    @Test
    @DisplayName("Integration: Manejo de errores - Pedido no encontrado")
    void testPedidoNoEncontrado() throws Exception {
        mockMvc.perform(get("/api/pedidos/999"))
                .andExpect(status().isNotFound());

        mockMvc.perform(patch("/api/pedidos/999/estado")
                        .param("estado", "PROCESANDO"))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/pedidos/999"))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Integration: Verificar cálculo de total automático")
    void testCalculoTotalAutomatico() throws Exception {
        DetallePedido d1 = DetallePedido.builder()
                .idProducto(101)
                .cantidad(3)
                .subtotal(new BigDecimal("45000.00"))
                .build();

        DetallePedido d2 = DetallePedido.builder()
                .idProducto(102)
                .cantidad(2)
                .subtotal(new BigDecimal("30000.00"))
                .build();

        DetallePedido d3 = DetallePedido.builder()
                .idProducto(103)
                .cantidad(1)
                .subtotal(new BigDecimal("15000.00"))
                .build();

        Pedido pedido = Pedido.builder()
                .idUsuario(1)
                .detalles(Arrays.asList(d1, d2, d3))
                .build();

        mockMvc.perform(post("/api/pedidos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(pedido)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.total").value(90000.00)); // 45000 + 30000 + 15000
    }

    @Test
    @DisplayName("Integration: Verificar valores por defecto")
    void testValoresPorDefecto() throws Exception {
        Pedido pedido = Pedido.builder()
                .idUsuario(1)
                .detalles(Arrays.asList(
                        DetallePedido.builder()
                                .idProducto(101)
                                .cantidad(1)
                                .subtotal(new BigDecimal("10000.00"))
                                .build()
                ))
                .build();

        mockMvc.perform(post("/api/pedidos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(pedido)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.estado").value("PENDIENTE"))
                .andExpect(jsonPath("$.activo").value(true))
                .andExpect(jsonPath("$.fechaCreacion").exists());
    }

    @Test
    @DisplayName("Integration: Transaccionalidad - Eliminación en cascada")
    void testEliminacionEnCascada() throws Exception {
        // Crear pedido con detalles
        Pedido pedido = crearPedidoDePrueba(1, "PENDIENTE", new BigDecimal("50000.00"));
        Integer idPedido = pedido.getIdPedido();

        // Verificar que existen detalles
        List<DetallePedido> detalles = detallePedidoRepository.findByIdPedido(idPedido);
        assertFalse(detalles.isEmpty());

        // Eliminar pedido
        mockMvc.perform(delete("/api/pedidos/" + idPedido))
                .andExpect(status().isNoContent());

        // Verificar que se eliminaron los detalles también
        List<DetallePedido> detallesDespues = detallePedidoRepository.findByIdPedido(idPedido);
        assertTrue(detallesDespues.isEmpty());
    }

    @Test
    @DisplayName("Integration: Múltiples actualizaciones de estado")
    void testMultiplesActualizacionesEstado() throws Exception {
        Pedido pedido = crearPedidoDePrueba(1, "PENDIENTE", new BigDecimal("50000.00"));
        Integer idPedido = pedido.getIdPedido();

        String[] flujoEstados = {"PROCESANDO", "ENVIADO", "ENTREGADO"};

        for (String estado : flujoEstados) {
            mockMvc.perform(patch("/api/pedidos/" + idPedido + "/estado")
                            .param("estado", estado))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.estado").value(estado));

            // Verificar en BD
            Pedido pedidoDB = pedidoRepository.findById(idPedido).orElseThrow();
            assertEquals(estado, pedidoDB.getEstado());
        }
    }

    @Test
    @DisplayName("Integration: Crear pedido sin detalles")
    void testCrearPedidoSinDetalles() throws Exception {
        Pedido pedido = Pedido.builder()
                .idUsuario(1)
                .detalles(Arrays.asList())
                .build();

        mockMvc.perform(post("/api/pedidos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(pedido)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.total").value(0))
                .andExpect(jsonPath("$.detalles", hasSize(0)));
    }

    // ===== MÉTODOS AUXILIARES =====

    /**
     * Crea un pedido de prueba en la base de datos
     */
    private Pedido crearPedidoDePrueba(Integer idUsuario, String estado, BigDecimal totalBase) {
        // Crear detalles
        DetallePedido detalle = DetallePedido.builder()
                .idProducto(100 + (int) (Math.random() * 100))
                .cantidad(1)
                .subtotal(totalBase)
                .build();

        // Crear pedido
        Pedido pedido = Pedido.builder()
                .idUsuario(idUsuario)
                .total(totalBase)
                .estado(estado)
                .activo(true)
                .detalles(Arrays.asList(detalle))
                .build();

        // Guardar usando servicio REST
        try {
            String response = mockMvc.perform(post("/api/pedidos")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(pedido)))
                    .andExpect(status().isCreated())
                    .andReturn()
                    .getResponse()
                    .getContentAsString();

            return objectMapper.readValue(response, Pedido.class);
        } catch (Exception e) {
            throw new RuntimeException("Error creando pedido de prueba", e);
        }
    }
}
