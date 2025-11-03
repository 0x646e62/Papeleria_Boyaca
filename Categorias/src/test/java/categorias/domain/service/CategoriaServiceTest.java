package categorias.domain.service;

import categorias.domain.model.Categoria;
import categorias.domain.repository.CategoriaRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Tests Unitarios - CategoriaService")
class CategoriaServiceTest {

    @Mock
    private CategoriaRepository categoriaRepository;

    @InjectMocks
    private CategoriaService categoriaService;

    private Categoria categoria;

    @BeforeEach
    void setUp() {
        categoria = Categoria.builder()
                .idCategoria(1)
                .nombre("Papelería")
                .descripcion("Artículos de papelería")
                .activo(true)
                .build();
    }

    @Test
    @DisplayName("Debe crear una categoría exitosamente")
    void testCrear_DebeCrearCategoria() {
        when(categoriaRepository.save(any(Categoria.class))).thenReturn(categoria);

        Categoria result = categoriaService.crear(categoria);

        assertThat(result).isNotNull();
        assertThat(result.getNombre()).isEqualTo("Papelería");
        assertThat(result.getActivo()).isTrue();
        verify(categoriaRepository, times(1)).save(any(Categoria.class));
    }

    @Test
    @DisplayName("Debe establecer activo=true al crear una categoría")
    void testCrear_DebeEstablecerActivoTrue() {
        Categoria nuevaCategoria = Categoria.builder()
                .nombre("Nueva Categoría")
                .activo(false)
                .build();

        when(categoriaRepository.save(any(Categoria.class))).thenAnswer(invocation -> {
            Categoria saved = invocation.getArgument(0);
            saved.setIdCategoria(2);
            return saved;
        });

        Categoria result = categoriaService.crear(nuevaCategoria);

        assertThat(result.getActivo()).isTrue();
    }

    @Test
    @DisplayName("Debe actualizar una categoría existente")
    void testActualizar_DebeActualizarCategoria() {
        when(categoriaRepository.existsById(1)).thenReturn(true);
        when(categoriaRepository.save(any(Categoria.class))).thenReturn(categoria);

        Categoria result = categoriaService.actualizar(1, categoria);

        assertThat(result).isNotNull();
        assertThat(result.getIdCategoria()).isEqualTo(1);
        verify(categoriaRepository, times(1)).existsById(1);
        verify(categoriaRepository, times(1)).save(any(Categoria.class));
    }

    @Test
    @DisplayName("Debe lanzar excepción al actualizar categoría inexistente")
    void testActualizar_DebeLanzarExcepcionSiNoExiste() {
        when(categoriaRepository.existsById(999)).thenReturn(false);

        assertThatThrownBy(() -> categoriaService.actualizar(999, categoria))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Categoría no encontrada");

        verify(categoriaRepository, times(1)).existsById(999);
        verify(categoriaRepository, never()).save(any(Categoria.class));
    }

    @Test
    @DisplayName("Debe obtener una categoría por ID")
    void testObtenerPorId_DebeRetornarCategoria() {
        when(categoriaRepository.findById(1)).thenReturn(Optional.of(categoria));

        Categoria result = categoriaService.obtenerPorId(1);

        assertThat(result).isNotNull();
        assertThat(result.getIdCategoria()).isEqualTo(1);
        assertThat(result.getNombre()).isEqualTo("Papelería");
        verify(categoriaRepository, times(1)).findById(1);
    }

    @Test
    @DisplayName("Debe lanzar excepción cuando la categoría no existe")
    void testObtenerPorId_DebeLanzarExcepcionSiNoExiste() {
        when(categoriaRepository.findById(999)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> categoriaService.obtenerPorId(999))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Categoría no encontrada");

        verify(categoriaRepository, times(1)).findById(999);
    }

    @Test
    @DisplayName("Debe obtener todas las categorías")
    void testObtenerTodas_DebeRetornarTodasLasCategorias() {
        List<Categoria> categorias = Arrays.asList(
                categoria,
                Categoria.builder().idCategoria(2).nombre("Oficina").activo(true).build()
        );
        when(categoriaRepository.findAll()).thenReturn(categorias);

        List<Categoria> result = categoriaService.obtenerTodas();

        assertThat(result).hasSize(2);
        assertThat(result.get(0).getNombre()).isEqualTo("Papelería");
        verify(categoriaRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("Debe obtener solo categorías activas")
    void testObtenerActivas_DebeRetornarSoloActivas() {
        List<Categoria> categoriasActivas = Arrays.asList(categoria);
        when(categoriaRepository.findByActivo(true)).thenReturn(categoriasActivas);

        List<Categoria> result = categoriaService.obtenerActivas();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getActivo()).isTrue();
        verify(categoriaRepository, times(1)).findByActivo(true);
    }

    @Test
    @DisplayName("Debe eliminar una categoría existente")
    void testEliminar_DebeEliminarCategoria() {
        when(categoriaRepository.existsById(1)).thenReturn(true);
        doNothing().when(categoriaRepository).deleteById(1);

        categoriaService.eliminar(1);

        verify(categoriaRepository, times(1)).existsById(1);
        verify(categoriaRepository, times(1)).deleteById(1);
    }

    @Test
    @DisplayName("Debe lanzar excepción al eliminar categoría inexistente")
    void testEliminar_DebeLanzarExcepcionSiNoExiste() {
        when(categoriaRepository.existsById(999)).thenReturn(false);

        assertThatThrownBy(() -> categoriaService.eliminar(999))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Categoría no encontrada");

        verify(categoriaRepository, times(1)).existsById(999);
        verify(categoriaRepository, never()).deleteById(anyInt());
    }
}
