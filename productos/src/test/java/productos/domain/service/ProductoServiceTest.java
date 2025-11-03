package productos.domain.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import productos.domain.model.Producto;
import productos.domain.repository.ProductoRepository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Tests Unitarios - ProductoService")
class ProductoServiceTest {

    @Mock
    private ProductoRepository productoRepository;

    @InjectMocks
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
    @DisplayName("Debe crear un producto con valores por defecto")
    void testCrear_DebeAsignarValoresPorDefecto() {
        Producto nuevoProducto = Producto.builder()
                .nombre("Lapicero")
                .precio(new BigDecimal("2000.00"))
                .stock(100)
                .idCategoria(2)
                .build();

        when(productoRepository.save(any(Producto.class))).thenReturn(nuevoProducto);

        Producto resultado = productoService.crear(nuevoProducto);

        assertThat(resultado.getActivo()).isTrue();
        assertThat(resultado.getFechaCreacion()).isNotNull();
        verify(productoRepository, times(1)).save(any(Producto.class));
    }

    @Test
    @DisplayName("Debe actualizar un producto existente")
    void testActualizar_ProductoExistente() {
        when(productoRepository.existsById(1)).thenReturn(true);
        when(productoRepository.save(any(Producto.class))).thenReturn(productoTest);

        Producto resultado = productoService.actualizar(1, productoTest);

        assertThat(resultado.getIdProducto()).isEqualTo(1);
        verify(productoRepository, times(1)).existsById(1);
        verify(productoRepository, times(1)).save(any(Producto.class));
    }

    @Test
    @DisplayName("Debe lanzar excepción al actualizar producto inexistente")
    void testActualizar_ProductoNoExistente_DebeLanzarExcepcion() {
        when(productoRepository.existsById(999)).thenReturn(false);

        assertThatThrownBy(() -> productoService.actualizar(999, productoTest))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Producto no encontrado con ID: 999");

        verify(productoRepository, times(1)).existsById(999);
        verify(productoRepository, never()).save(any(Producto.class));
    }

    @Test
    @DisplayName("Debe obtener un producto por ID")
    void testObtenerPorId_ProductoExistente() {
        when(productoRepository.findById(1)).thenReturn(Optional.of(productoTest));

        Producto resultado = productoService.obtenerPorId(1);

        assertThat(resultado).isNotNull();
        assertThat(resultado.getIdProducto()).isEqualTo(1);
        assertThat(resultado.getNombre()).isEqualTo("Cuaderno Norma");
        verify(productoRepository, times(1)).findById(1);
    }

    @Test
    @DisplayName("Debe lanzar excepción al obtener producto inexistente")
    void testObtenerPorId_ProductoNoExistente_DebeLanzarExcepcion() {
        when(productoRepository.findById(999)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> productoService.obtenerPorId(999))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Producto no encontrado con ID: 999");

        verify(productoRepository, times(1)).findById(999);
    }

    @Test
    @DisplayName("Debe listar todos los productos")
    void testObtenerTodos() {
        List<Producto> productos = Arrays.asList(productoTest);
        when(productoRepository.findAll()).thenReturn(productos);

        List<Producto> resultado = productoService.obtenerTodos();

        assertThat(resultado).hasSize(1);
        assertThat(resultado.get(0).getNombre()).isEqualTo("Cuaderno Norma");
        verify(productoRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("Debe listar solo productos activos")
    void testObtenerActivos() {
        List<Producto> productos = Arrays.asList(productoTest);
        when(productoRepository.findByActivo(true)).thenReturn(productos);

        List<Producto> resultado = productoService.obtenerActivos();

        assertThat(resultado).hasSize(1);
        assertThat(resultado.get(0).getActivo()).isTrue();
        verify(productoRepository, times(1)).findByActivo(true);
    }

    @Test
    @DisplayName("Debe listar productos por categoría")
    void testObtenerPorCategoria() {
        List<Producto> productos = Arrays.asList(productoTest);
        when(productoRepository.findByIdCategoria(1)).thenReturn(productos);

        List<Producto> resultado = productoService.obtenerPorCategoria(1);

        assertThat(resultado).hasSize(1);
        assertThat(resultado.get(0).getIdCategoria()).isEqualTo(1);
        verify(productoRepository, times(1)).findByIdCategoria(1);
    }

    @Test
    @DisplayName("Debe listar productos activos por categoría")
    void testObtenerActivosPorCategoria() {
        List<Producto> productos = Arrays.asList(productoTest);
        when(productoRepository.findByActivoAndIdCategoria(true, 1)).thenReturn(productos);

        List<Producto> resultado = productoService.obtenerActivosPorCategoria(1);

        assertThat(resultado).hasSize(1);
        assertThat(resultado.get(0).getActivo()).isTrue();
        assertThat(resultado.get(0).getIdCategoria()).isEqualTo(1);
        verify(productoRepository, times(1)).findByActivoAndIdCategoria(true, 1);
    }

    @Test
    @DisplayName("Debe eliminar un producto existente")
    void testEliminar_ProductoExistente() {
        when(productoRepository.existsById(1)).thenReturn(true);

        productoService.eliminar(1);

        verify(productoRepository, times(1)).existsById(1);
        verify(productoRepository, times(1)).deleteById(1);
    }

    @Test
    @DisplayName("Debe lanzar excepción al eliminar producto inexistente")
    void testEliminar_ProductoNoExistente_DebeLanzarExcepcion() {
        when(productoRepository.existsById(999)).thenReturn(false);

        assertThatThrownBy(() -> productoService.eliminar(999))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Producto no encontrado con ID: 999");

        verify(productoRepository, times(1)).existsById(999);
        verify(productoRepository, never()).deleteById(any());
    }

    @Test
    @DisplayName("Debe actualizar el stock de un producto")
    void testActualizarStock() {
        when(productoRepository.findById(1)).thenReturn(Optional.of(productoTest));
        when(productoRepository.save(any(Producto.class))).thenReturn(productoTest);

        Producto resultado = productoService.actualizarStock(1, 75);

        assertThat(resultado.getStock()).isEqualTo(75);
        verify(productoRepository, times(1)).findById(1);
        verify(productoRepository, times(1)).save(any(Producto.class));
    }
}
