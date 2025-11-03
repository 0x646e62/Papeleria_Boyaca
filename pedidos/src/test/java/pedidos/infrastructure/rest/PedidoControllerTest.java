package pedidos.infrastructure.rest;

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
import pedidos.domain.model.DetallePedido;
import pedidos.domain.model.Pedido;
import pedidos.domain.service.PedidoService;
import pedidos.infrastructure.config.JwtConfig;
import pedidos.infrastructure.security.JwtTokenValidator;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Tests unitarios para PedidoController usando MockMvc
 * Verifica los endpoints REST sin levantar el servidor completo
 */
@WebMvcTest(PedidoController.class)
@Import({JwtConfig.class, JwtTokenValidator.class, pedidos.infrastructure.security.JwtAuthenticationFilter.class, pedidos.infrastructure.config.SecurityConfig.class})
@ActiveProfiles("test")
@WithMockUser(username = "test-user", roles = {"USER"})
@DisplayName("Tests Unitarios - PedidoController")
class PedidoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private PedidoService pedidoService;

    private Pedido pedidoEjemplo;
    private DetallePedido detalleEjemplo;

    @BeforeEach
    void setUp() {
        detalleEjemplo = DetallePedido.builder()
                .idDetalle(1)
                .idProducto(101)
                .cantidad(2)
                .subtotal(new BigDecimal("50.00"))
                .build();

        pedidoEjemplo = Pedido.builder()
                .idPedido(1)
                .idUsuario(1)
                .total(new BigDecimal("50.00"))
                .estado("PENDIENTE")
                .activo(true)
                .fechaCreacion(LocalDateTime.now())
                .detalles(Arrays.asList(detalleEjemplo))
                .build();
    }

    @Test
    @DisplayName("POST /api/pedidos - Debe crear un nuevo pedido")
    void testCrearPedido_DebeRetornar201() throws Exception {
        // Given
        when(pedidoService.crear(any(Pedido.class))).thenReturn(pedidoEjemplo);

        String pedidoJson = objectMapper.writeValueAsString(pedidoEjemplo);

        // When & Then
        mockMvc.perform(post("/api/pedidos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(pedidoJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idPedido").value(1))
                .andExpect(jsonPath("$.idUsuario").value(1))
                .andExpect(jsonPath("$.estado").value("PENDIENTE"))
                .andExpect(jsonPath("$.total").value(50.00))
                .andExpect(jsonPath("$.detalles", hasSize(1)));

        verify(pedidoService, times(1)).crear(any(Pedido.class));
    }

    @Test
    @DisplayName("GET /api/pedidos/{id} - Debe retornar pedido por ID")
    void testObtenerPorId_DebeRetornar200() throws Exception {
        // Given
        when(pedidoService.obtenerPorId(1)).thenReturn(pedidoEjemplo);

        // When & Then
        mockMvc.perform(get("/api/pedidos/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.idPedido").value(1))
                .andExpect(jsonPath("$.estado").value("PENDIENTE"));

        verify(pedidoService, times(1)).obtenerPorId(1);
    }

    @Test
    @DisplayName("GET /api/pedidos/{id} - Debe retornar 404 si no existe")
    void testObtenerPorId_DebeRetornar404() throws Exception {
        // Given
        when(pedidoService.obtenerPorId(999))
                .thenThrow(new RuntimeException("Pedido no encontrado con ID: 999"));

        // When & Then
        mockMvc.perform(get("/api/pedidos/999")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());

        verify(pedidoService, times(1)).obtenerPorId(999);
    }

    @Test
    @DisplayName("GET /api/pedidos - Debe listar todos los pedidos")
    void testObtenerTodos_DebeRetornar200() throws Exception {
        // Given
        Pedido pedido2 = Pedido.builder()
                .idPedido(2)
                .idUsuario(1)
                .total(new BigDecimal("100.00"))
                .estado("PROCESANDO")
                .activo(true)
                .fechaCreacion(LocalDateTime.now())
                .detalles(Arrays.asList())
                .build();

        when(pedidoService.obtenerTodos()).thenReturn(Arrays.asList(pedidoEjemplo, pedido2));

        // When & Then
        mockMvc.perform(get("/api/pedidos")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].idPedido").value(1))
                .andExpect(jsonPath("$[1].idPedido").value(2));

        verify(pedidoService, times(1)).obtenerTodos();
    }

    @Test
    @DisplayName("GET /api/pedidos/estado/{estado} - Debe filtrar por estado")
    void testObtenerTodos_ConFiltroEstado() throws Exception {
        // Given
        when(pedidoService.obtenerPorEstado("PENDIENTE"))
                .thenReturn(Arrays.asList(pedidoEjemplo));

        // When & Then
        mockMvc.perform(get("/api/pedidos/estado/PENDIENTE")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].estado").value("PENDIENTE"));

        verify(pedidoService, times(1)).obtenerPorEstado("PENDIENTE");
    }

    @Test
    @DisplayName("GET /api/pedidos/usuario/{idUsuario} - Debe filtrar por usuario")
    void testObtenerTodos_ConFiltroUsuario() throws Exception {
        // Given
        when(pedidoService.obtenerPorUsuario(1))
                .thenReturn(Arrays.asList(pedidoEjemplo));

        // When & Then
        mockMvc.perform(get("/api/pedidos/usuario/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].idUsuario").value(1));

        verify(pedidoService, times(1)).obtenerPorUsuario(1);
    }

    @Test
    @DisplayName("PATCH /api/pedidos/{id}/estado - Debe actualizar estado")
    void testActualizarEstado_DebeRetornar200() throws Exception {
        // Given
        Pedido pedidoActualizado = Pedido.builder()
                .idPedido(1)
                .idUsuario(1)
                .total(new BigDecimal("50.00"))
                .estado("PROCESANDO")
                .activo(true)
                .fechaCreacion(LocalDateTime.now())
                .detalles(Arrays.asList(detalleEjemplo))
                .build();

        when(pedidoService.actualizarEstado(1, "PROCESANDO"))
                .thenReturn(pedidoActualizado);

        // When & Then
        mockMvc.perform(patch("/api/pedidos/1/estado")
                        .param("estado", "PROCESANDO")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("PROCESANDO"));

        verify(pedidoService, times(1)).actualizarEstado(1, "PROCESANDO");
    }

    @Test
    @DisplayName("PATCH /api/pedidos/{id}/cancelar - Debe cancelar pedido")
    void testCancelarPedido_DebeRetornar200() throws Exception {
        // Given
        Pedido pedidoCancelado = Pedido.builder()
                .idPedido(1)
                .idUsuario(1)
                .total(new BigDecimal("50.00"))
                .estado("CANCELADO")
                .activo(false)
                .fechaCreacion(LocalDateTime.now())
                .detalles(Arrays.asList(detalleEjemplo))
                .build();

        when(pedidoService.cancelar(1)).thenReturn(pedidoCancelado);

        // When & Then
        mockMvc.perform(patch("/api/pedidos/1/cancelar")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("CANCELADO"))
                .andExpect(jsonPath("$.activo").value(false));

        verify(pedidoService, times(1)).cancelar(1);
    }

    @Test
    @DisplayName("DELETE /api/pedidos/{id} - Debe eliminar un pedido")
    void testEliminarPedido_DebeRetornar204() throws Exception {
        // Given
        doNothing().when(pedidoService).eliminar(1);

        // When & Then
        mockMvc.perform(delete("/api/pedidos/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNoContent());

        verify(pedidoService, times(1)).eliminar(1);
    }

    @Test
    @DisplayName("DELETE /api/pedidos/{id} - Debe manejar pedido inexistente")
    void testEliminarPedido_PedidoNoExiste() throws Exception {
        // Given
        doThrow(new RuntimeException("Pedido no encontrado con ID: 999"))
                .when(pedidoService).eliminar(999);

        // When & Then
        mockMvc.perform(delete("/api/pedidos/999")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());

        verify(pedidoService, times(1)).eliminar(999);
    }

    @Test
    @DisplayName("POST /api/pedidos - Debe validar campos requeridos")
    void testCrearPedido_ConDatosInvalidos() throws Exception {
        // Given - Pedido sin detalles
        Pedido pedidoInvalido = Pedido.builder()
                .idUsuario(1)
                .total(new BigDecimal("0.00"))
                .build();

        String pedidoJson = objectMapper.writeValueAsString(pedidoInvalido);

        when(pedidoService.crear(any(Pedido.class)))
                .thenThrow(new IllegalArgumentException("Detalles no pueden estar vacíos"));

        // When & Then
        mockMvc.perform(post("/api/pedidos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(pedidoJson))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("GET /api/pedidos/estado/{estado} - Debe filtrar correctamente")
    void testObtenerTodos_ConMultiplesFiltros() throws Exception {
        // Given
        when(pedidoService.obtenerPorEstado("PENDIENTE")).thenReturn(Arrays.asList(pedidoEjemplo));

        // When & Then
        mockMvc.perform(get("/api/pedidos/estado/PENDIENTE")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        verify(pedidoService, times(1)).obtenerPorEstado("PENDIENTE");
    }
}
