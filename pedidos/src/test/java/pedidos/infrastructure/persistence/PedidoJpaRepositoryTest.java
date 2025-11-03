package pedidos.infrastructure.persistence;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import pedidos.infrastructure.persistence.entity.DetallePedidoEntity;
import pedidos.infrastructure.persistence.entity.PedidoEntity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Tests de persistencia para PedidoJpaRepository
 * Usa H2 en memoria para pruebas rápidas
 */
@SpringBootTest
@ActiveProfiles("test")
@DisplayName("Tests de Repositorio - PedidoJpaRepository")
class PedidoJpaRepositoryTest {

    @Autowired
    private PedidoJpaRepository pedidoRepository;

    @Autowired
    private DetallePedidoJpaRepository detallePedidoRepository;

    private PedidoEntity pedido1;
    private PedidoEntity pedido2;

    @BeforeEach
    void setUp() {
        // Limpiar datos anteriores
        detallePedidoRepository.deleteAll();
        pedidoRepository.deleteAll();

        // Crear datos de prueba
        pedido1 = PedidoEntity.builder()
                .idUsuario(1)
                .total(new BigDecimal("55000.00"))
                .estado("PENDIENTE")
                .activo(true)
                .fechaCreacion(LocalDateTime.now())
                .build();

        pedido2 = PedidoEntity.builder()
                .idUsuario(2)
                .total(new BigDecimal("80000.00"))
                .estado("PROCESANDO")
                .activo(true)
                .fechaCreacion(LocalDateTime.now().minusHours(1))
                .build();
    }

    @Test
    @DisplayName("Guardar y recuperar pedido")
    void testGuardarYRecuperar() {
        // Given
        PedidoEntity pedidoGuardado = pedidoRepository.save(pedido1);

        // When
        Optional<PedidoEntity> pedidoRecuperado = pedidoRepository.findById(pedidoGuardado.getIdPedido());

        // Then
        assertTrue(pedidoRecuperado.isPresent());
        assertEquals(pedido1.getIdUsuario(), pedidoRecuperado.get().getIdUsuario());
        assertEquals(pedido1.getTotal(), pedidoRecuperado.get().getTotal());
        assertEquals(pedido1.getEstado(), pedidoRecuperado.get().getEstado());
    }

    @Test
    @DisplayName("Buscar pedidos por usuario")
    void testFindByIdUsuario() {
        // Given
        pedidoRepository.save(pedido1);
        PedidoEntity pedido1b = PedidoEntity.builder()
                .idUsuario(1)
                .total(new BigDecimal("30000.00"))
                .estado("ENVIADO")
                .activo(true)
                .fechaCreacion(LocalDateTime.now())
                .build();
        pedidoRepository.save(pedido1b);
        pedidoRepository.save(pedido2);

        // When
        List<PedidoEntity> pedidosUsuario1 = pedidoRepository.findByIdUsuario(1);
        List<PedidoEntity> pedidosUsuario2 = pedidoRepository.findByIdUsuario(2);

        // Then
        assertEquals(2, pedidosUsuario1.size());
        assertEquals(1, pedidosUsuario2.size());
        assertTrue(pedidosUsuario1.stream().allMatch(p -> p.getIdUsuario().equals(1)));
    }

    @Test
    @DisplayName("Buscar pedidos por estado")
    void testFindByEstado() {
        // Given
        pedidoRepository.save(pedido1);
        PedidoEntity pedido1b = PedidoEntity.builder()
                .idUsuario(3)
                .total(new BigDecimal("45000.00"))
                .estado("PENDIENTE")
                .activo(true)
                .fechaCreacion(LocalDateTime.now())
                .build();
        pedidoRepository.save(pedido1b);
        pedidoRepository.save(pedido2);

        // When
        List<PedidoEntity> pedidosPendientes = pedidoRepository.findByEstado("PENDIENTE");
        List<PedidoEntity> pedidosProcesando = pedidoRepository.findByEstado("PROCESANDO");

        // Then
        assertEquals(2, pedidosPendientes.size());
        assertEquals(1, pedidosProcesando.size());
        assertTrue(pedidosPendientes.stream().allMatch(p -> p.getEstado().equals("PENDIENTE")));
    }

    @Test
    @DisplayName("Actualizar estado del pedido")
    void testActualizarEstado() {
        // Given
        PedidoEntity pedidoGuardado = pedidoRepository.save(pedido1);
        Integer idPedido = pedidoGuardado.getIdPedido();

        // When
        PedidoEntity pedidoParaActualizar = pedidoRepository.findById(idPedido).orElseThrow();
        pedidoParaActualizar.setEstado("ENVIADO");
        PedidoEntity pedidoActualizado = pedidoRepository.save(pedidoParaActualizar);

        // Then
        assertEquals("ENVIADO", pedidoActualizado.getEstado());
        PedidoEntity pedidoVerificado = pedidoRepository.findById(idPedido).orElseThrow();
        assertEquals("ENVIADO", pedidoVerificado.getEstado());
    }

    @Test
    @DisplayName("Eliminar pedido")
    void testEliminarPedido() {
        // Given
        PedidoEntity pedidoGuardado = pedidoRepository.save(pedido1);
        Integer idPedido = pedidoGuardado.getIdPedido();

        // When
        pedidoRepository.deleteById(idPedido);

        // Then
        assertFalse(pedidoRepository.existsById(idPedido));
    }

    @Test
    @DisplayName("Verificar que existsById funciona correctamente")
    void testExistsById() {
        // Given
        PedidoEntity pedidoGuardado = pedidoRepository.save(pedido1);
        Integer idPedido = pedidoGuardado.getIdPedido();

        // Then
        assertTrue(pedidoRepository.existsById(idPedido));
        assertFalse(pedidoRepository.existsById(999));
    }

    @Test
    @DisplayName("Listar todos los pedidos")
    void testFindAll() {
        // Given
        pedidoRepository.save(pedido1);
        pedidoRepository.save(pedido2);

        // When
        List<PedidoEntity> todos = pedidoRepository.findAll();

        // Then
        assertEquals(2, todos.size());
    }

    @Test
    @DisplayName("Verificar valores por defecto en onCreate")
    void testValoresPorDefecto() {
        // Given
        PedidoEntity pedidoSinDefectos = PedidoEntity.builder()
                .idUsuario(1)
                .total(new BigDecimal("10000.00"))
                .build();

        // When
        PedidoEntity pedidoGuardado = pedidoRepository.save(pedidoSinDefectos);

        // Then
        PedidoEntity pedidoRecuperado = pedidoRepository.findById(pedidoGuardado.getIdPedido()).orElseThrow();
        assertNotNull(pedidoRecuperado.getFechaCreacion());
        assertTrue(pedidoRecuperado.getActivo());
        assertEquals("PENDIENTE", pedidoRecuperado.getEstado());
    }
}
