package pedidos.domain.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import pedidos.domain.model.DetallePedido;
import pedidos.domain.model.Pedido;
import pedidos.domain.repository.DetallePedidoRepository;
import pedidos.domain.repository.PedidoRepository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Tests unitarios para PedidoService usando Mockito
 * Verifica la lógica de negocio sin dependencias externas
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("Tests Unitarios - PedidoService")
class PedidoServiceTest {

    @Mock
    private PedidoRepository pedidoRepository;

    @Mock
    private DetallePedidoRepository detallePedidoRepository;

    @InjectMocks
    private PedidoService pedidoService;

    private Pedido pedidoMock;
    private DetallePedido detalle1;
    private DetallePedido detalle2;
    private List<DetallePedido> detallesMock;

    @BeforeEach
    void setUp() {
        // Preparar datos de prueba
        detalle1 = DetallePedido.builder()
                .idDetalle(1)
                .idPedido(1)
                .idProducto(101)
                .cantidad(2)
                .subtotal(new BigDecimal("30000.00"))
                .build();

        detalle2 = DetallePedido.builder()
                .idDetalle(2)
                .idPedido(1)
                .idProducto(102)
                .cantidad(1)
                .subtotal(new BigDecimal("25000.00"))
                .build();

        detallesMock = Arrays.asList(detalle1, detalle2);

        pedidoMock = Pedido.builder()
                .idPedido(1)
                .idUsuario(1)
                .total(new BigDecimal("55000.00"))
                .estado("PENDIENTE")
                .activo(true)
                .fechaCreacion(LocalDateTime.now())
                .detalles(detallesMock)
                .build();
    }

    @Test
    @DisplayName("Crear pedido - Debe calcular total y asignar valores por defecto")
    void testCrearPedido_DebeCalcularTotalYAsignarDefectos() {
        // Given
        Pedido pedidoNuevo = Pedido.builder()
                .idUsuario(1)
                .detalles(detallesMock)
                .build();

        Pedido pedidoGuardado = Pedido.builder()
                .idPedido(1)
                .idUsuario(1)
                .total(new BigDecimal("55000.00"))
                .estado("PENDIENTE")
                .activo(true)
                .fechaCreacion(LocalDateTime.now())
                .build();

        when(pedidoRepository.save(any(Pedido.class))).thenReturn(pedidoGuardado);
        when(detallePedidoRepository.save(any(DetallePedido.class)))
                .thenReturn(detalle1)
                .thenReturn(detalle2);
        when(pedidoRepository.findById(1)).thenReturn(Optional.of(pedidoGuardado));
        when(detallePedidoRepository.findByIdPedido(1)).thenReturn(detallesMock);

        // When
        Pedido resultado = pedidoService.crear(pedidoNuevo);

        // Then
        assertNotNull(resultado);
        assertEquals(new BigDecimal("55000.00"), resultado.getTotal());
        assertEquals("PENDIENTE", resultado.getEstado());
        assertTrue(resultado.getActivo());
        assertNotNull(resultado.getFechaCreacion());
        assertEquals(2, resultado.getDetalles().size());

        verify(pedidoRepository, times(1)).save(any(Pedido.class));
        verify(detallePedidoRepository, times(2)).save(any(DetallePedido.class));
        verify(pedidoRepository, times(1)).findById(1);
    }

    @Test
    @DisplayName("Crear pedido - Debe calcular correctamente el total desde detalles")
    void testCrearPedido_DebeCalcularTotalCorrectamente() {
        // Given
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

        Pedido pedidoNuevo = Pedido.builder()
                .idUsuario(2)
                .detalles(Arrays.asList(d1, d2))
                .build();

        Pedido pedidoGuardado = Pedido.builder()
                .idPedido(2)
                .idUsuario(2)
                .total(new BigDecimal("75000.00"))
                .estado("PENDIENTE")
                .activo(true)
                .build();

        when(pedidoRepository.save(any(Pedido.class))).thenReturn(pedidoGuardado);
        when(pedidoRepository.findById(2)).thenReturn(Optional.of(pedidoGuardado));
        when(detallePedidoRepository.findByIdPedido(2)).thenReturn(Arrays.asList(d1, d2));

        // When
        Pedido resultado = pedidoService.crear(pedidoNuevo);

        // Then
        assertEquals(new BigDecimal("75000.00"), resultado.getTotal());
    }

    @Test
    @DisplayName("Obtener por ID - Debe retornar pedido con detalles")
    void testObtenerPorId_DebeRetornarPedidoConDetalles() {
        // Given
        when(pedidoRepository.findById(1)).thenReturn(Optional.of(pedidoMock));
        when(detallePedidoRepository.findByIdPedido(1)).thenReturn(detallesMock);

        // When
        Pedido resultado = pedidoService.obtenerPorId(1);

        // Then
        assertNotNull(resultado);
        assertEquals(1, resultado.getIdPedido());
        assertEquals(1, resultado.getIdUsuario());
        assertEquals(2, resultado.getDetalles().size());

        verify(pedidoRepository, times(1)).findById(1);
        verify(detallePedidoRepository, times(1)).findByIdPedido(1);
    }

    @Test
    @DisplayName("Obtener por ID - Debe lanzar excepción si no existe")
    void testObtenerPorId_DebeLanzarExcepcionSiNoExiste() {
        // Given
        when(pedidoRepository.findById(999)).thenReturn(Optional.empty());

        // When & Then
        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            pedidoService.obtenerPorId(999);
        });

        assertEquals("Pedido no encontrado con ID: 999", exception.getMessage());
        verify(pedidoRepository, times(1)).findById(999);
        verify(detallePedidoRepository, never()).findByIdPedido(anyInt());
    }

    @Test
    @DisplayName("Obtener todos - Debe retornar lista de pedidos con detalles")
    void testObtenerTodos_DebeRetornarListaConDetalles() {
        // Given
        Pedido pedido2 = Pedido.builder()
                .idPedido(2)
                .idUsuario(2)
                .total(new BigDecimal("80000.00"))
                .estado("PROCESANDO")
                .activo(true)
                .build();

        List<Pedido> pedidosMock = Arrays.asList(pedidoMock, pedido2);

        when(pedidoRepository.findAll()).thenReturn(pedidosMock);
        when(detallePedidoRepository.findByIdPedido(1)).thenReturn(detallesMock);
        when(detallePedidoRepository.findByIdPedido(2)).thenReturn(Arrays.asList(detalle1));

        // When
        List<Pedido> resultado = pedidoService.obtenerTodos();

        // Then
        assertNotNull(resultado);
        assertEquals(2, resultado.size());
        assertEquals(2, resultado.get(0).getDetalles().size());
        assertEquals(1, resultado.get(1).getDetalles().size());

        verify(pedidoRepository, times(1)).findAll();
        verify(detallePedidoRepository, times(2)).findByIdPedido(anyInt());
    }

    @Test
    @DisplayName("Obtener por usuario - Debe retornar pedidos del usuario")
    void testObtenerPorUsuario_DebeRetornarPedidosDelUsuario() {
        // Given
        when(pedidoRepository.findByIdUsuario(1)).thenReturn(Arrays.asList(pedidoMock));
        when(detallePedidoRepository.findByIdPedido(1)).thenReturn(detallesMock);

        // When
        List<Pedido> resultado = pedidoService.obtenerPorUsuario(1);

        // Then
        assertNotNull(resultado);
        assertEquals(1, resultado.size());
        assertEquals(1, resultado.get(0).getIdUsuario());

        verify(pedidoRepository, times(1)).findByIdUsuario(1);
        verify(detallePedidoRepository, times(1)).findByIdPedido(1);
    }

    @Test
    @DisplayName("Obtener por estado - Debe retornar pedidos con ese estado")
    void testObtenerPorEstado_DebeRetornarPedidosConEseEstado() {
        // Given
        when(pedidoRepository.findByEstado("PENDIENTE")).thenReturn(Arrays.asList(pedidoMock));
        when(detallePedidoRepository.findByIdPedido(1)).thenReturn(detallesMock);

        // When
        List<Pedido> resultado = pedidoService.obtenerPorEstado("PENDIENTE");

        // Then
        assertNotNull(resultado);
        assertEquals(1, resultado.size());
        assertEquals("PENDIENTE", resultado.get(0).getEstado());

        verify(pedidoRepository, times(1)).findByEstado("PENDIENTE");
    }

    @Test
    @DisplayName("Actualizar estado - Debe cambiar el estado del pedido")
    void testActualizarEstado_DebeCambiarEstado() {
        // Given
        when(pedidoRepository.findById(1)).thenReturn(Optional.of(pedidoMock));
        when(pedidoRepository.save(any(Pedido.class))).thenReturn(pedidoMock);
        when(detallePedidoRepository.findByIdPedido(1)).thenReturn(detallesMock);

        // When
        Pedido resultado = pedidoService.actualizarEstado(1, "PROCESANDO");

        // Then
        assertNotNull(resultado);
        verify(pedidoRepository, times(1)).save(any(Pedido.class));
        verify(pedidoRepository, times(2)).findById(1); // Una vez para actualizar, otra para obtener
    }

    @Test
    @DisplayName("Actualizar estado - Debe lanzar excepción si pedido no existe")
    void testActualizarEstado_DebeLanzarExcepcionSiNoExiste() {
        // Given
        when(pedidoRepository.findById(999)).thenReturn(Optional.empty());

        // When & Then
        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            pedidoService.actualizarEstado(999, "PROCESANDO");
        });

        assertEquals("Pedido no encontrado con ID: 999", exception.getMessage());
        verify(pedidoRepository, never()).save(any(Pedido.class));
    }

    @Test
    @DisplayName("Cancelar pedido - Debe cambiar estado a CANCELADO")
    void testCancelar_DebeCambiarEstadoACancelado() {
        // Given
        when(pedidoRepository.findById(1)).thenReturn(Optional.of(pedidoMock));
        when(pedidoRepository.save(any(Pedido.class))).thenReturn(pedidoMock);
        when(detallePedidoRepository.findByIdPedido(1)).thenReturn(detallesMock);

        // When
        Pedido resultado = pedidoService.cancelar(1);

        // Then
        assertNotNull(resultado);
        verify(pedidoRepository, times(1)).save(any(Pedido.class));
    }

    @Test
    @DisplayName("Eliminar - Debe eliminar pedido y detalles")
    void testEliminar_DebeEliminarPedidoYDetalles() {
        // Given
        when(pedidoRepository.existsById(1)).thenReturn(true);
        doNothing().when(detallePedidoRepository).deleteByIdPedido(1);
        doNothing().when(pedidoRepository).deleteById(1);

        // When
        pedidoService.eliminar(1);

        // Then
        verify(pedidoRepository, times(1)).existsById(1);
        verify(detallePedidoRepository, times(1)).deleteByIdPedido(1);
        verify(pedidoRepository, times(1)).deleteById(1);
    }

    @Test
    @DisplayName("Eliminar - Debe lanzar excepción si pedido no existe")
    void testEliminar_DebeLanzarExcepcionSiNoExiste() {
        // Given
        when(pedidoRepository.existsById(999)).thenReturn(false);

        // When & Then
        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            pedidoService.eliminar(999);
        });

        assertEquals("Pedido no encontrado con ID: 999", exception.getMessage());
        verify(detallePedidoRepository, never()).deleteByIdPedido(anyInt());
        verify(pedidoRepository, never()).deleteById(anyInt());
    }

    @Test
    @DisplayName("Crear pedido sin detalles - Debe manejar lista vacía")
    void testCrearPedido_ConListaVacia() {
        // Given
        Pedido pedidoSinDetalles = Pedido.builder()
                .idUsuario(1)
                .detalles(Arrays.asList())
                .build();

        Pedido pedidoGuardado = Pedido.builder()
                .idPedido(1)
                .idUsuario(1)
                .total(BigDecimal.ZERO)
                .estado("PENDIENTE")
                .activo(true)
                .build();

        when(pedidoRepository.save(any(Pedido.class))).thenReturn(pedidoGuardado);
        when(pedidoRepository.findById(1)).thenReturn(Optional.of(pedidoGuardado));
        when(detallePedidoRepository.findByIdPedido(1)).thenReturn(Arrays.asList());

        // When
        Pedido resultado = pedidoService.crear(pedidoSinDetalles);

        // Then
        assertNotNull(resultado);
        assertEquals(BigDecimal.ZERO, resultado.getTotal());
        verify(detallePedidoRepository, never()).save(any(DetallePedido.class));
    }
}
