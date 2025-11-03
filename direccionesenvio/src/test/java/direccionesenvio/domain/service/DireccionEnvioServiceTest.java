package direccionesenvio.domain.service;

import direccionesenvio.domain.model.DireccionEnvio;
import direccionesenvio.domain.repository.DireccionEnvioRepository;
import org.junit.jupiter.api.BeforeEach;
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
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DireccionEnvioServiceTest {

    @Mock
    private DireccionEnvioRepository direccionEnvioRepository;

    @InjectMocks
    private DireccionEnvioService direccionEnvioService;

    private DireccionEnvio direccionEnvio;

    @BeforeEach
    void setUp() {
        direccionEnvio = DireccionEnvio.builder()
                .idDireccion(1)
                .idUsuario(100)
                .direccion("Calle 123")
                .ciudad("Bogotá")
                .pais("Colombia")
                .codigoPostal("110111")
                .activo(true)
                .build();
    }

    @Test
    void testCrearDireccionEnvio() {
        when(direccionEnvioRepository.save(any(DireccionEnvio.class))).thenReturn(direccionEnvio);

        DireccionEnvio resultado = direccionEnvioService.crear(direccionEnvio);

        assertThat(resultado).isNotNull();
        assertThat(resultado.getIdDireccion()).isEqualTo(1);
        assertThat(resultado.getDireccion()).isEqualTo("Calle 123");
        verify(direccionEnvioRepository, times(1)).save(any(DireccionEnvio.class));
    }

    @Test
    void testCrearDireccionEnvioConActivoNull() {
        DireccionEnvio direccionSinActivo = DireccionEnvio.builder()
                .idUsuario(100)
                .direccion("Calle 456")
                .activo(null)
                .build();

        when(direccionEnvioRepository.save(any(DireccionEnvio.class))).thenAnswer(invocation -> {
            DireccionEnvio arg = invocation.getArgument(0);
            arg.setIdDireccion(2);
            return arg;
        });

        DireccionEnvio resultado = direccionEnvioService.crear(direccionSinActivo);

        assertThat(resultado.getActivo()).isTrue();
        verify(direccionEnvioRepository, times(1)).save(any(DireccionEnvio.class));
    }

    @Test
    void testCrearDireccionEnvioSinDireccion() {
        DireccionEnvio direccionInvalida = DireccionEnvio.builder()
                .idUsuario(100)
                .direccion(null)
                .build();

        assertThatThrownBy(() -> direccionEnvioService.crear(direccionInvalida))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("La dirección es obligatoria");

        verify(direccionEnvioRepository, never()).save(any(DireccionEnvio.class));
    }

    @Test
    void testCrearDireccionEnvioConDireccionVacia() {
        DireccionEnvio direccionInvalida = DireccionEnvio.builder()
                .idUsuario(100)
                .direccion("   ")
                .build();

        assertThatThrownBy(() -> direccionEnvioService.crear(direccionInvalida))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("La dirección es obligatoria");

        verify(direccionEnvioRepository, never()).save(any(DireccionEnvio.class));
    }

    @Test
    void testCrearDireccionEnvioSinIdUsuario() {
        DireccionEnvio direccionInvalida = DireccionEnvio.builder()
                .idUsuario(null)
                .direccion("Calle 123")
                .build();

        assertThatThrownBy(() -> direccionEnvioService.crear(direccionInvalida))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("El ID de usuario es obligatorio");

        verify(direccionEnvioRepository, never()).save(any(DireccionEnvio.class));
    }

    @Test
    void testActualizarDireccionEnvio() {
        when(direccionEnvioRepository.existsById(1)).thenReturn(true);
        when(direccionEnvioRepository.save(any(DireccionEnvio.class))).thenReturn(direccionEnvio);

        DireccionEnvio resultado = direccionEnvioService.actualizar(1, direccionEnvio);

        assertThat(resultado).isNotNull();
        assertThat(resultado.getIdDireccion()).isEqualTo(1);
        verify(direccionEnvioRepository, times(1)).existsById(1);
        verify(direccionEnvioRepository, times(1)).save(any(DireccionEnvio.class));
    }

    @Test
    void testActualizarDireccionEnvioNoExiste() {
        when(direccionEnvioRepository.existsById(999)).thenReturn(false);

        assertThatThrownBy(() -> direccionEnvioService.actualizar(999, direccionEnvio))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("no encontrada con ID: 999");

        verify(direccionEnvioRepository, times(1)).existsById(999);
        verify(direccionEnvioRepository, never()).save(any(DireccionEnvio.class));
    }

    @Test
    void testActualizarDireccionEnvioSinDireccion() {
        when(direccionEnvioRepository.existsById(1)).thenReturn(true);

        DireccionEnvio direccionInvalida = DireccionEnvio.builder()
                .idUsuario(100)
                .direccion(null)
                .build();

        assertThatThrownBy(() -> direccionEnvioService.actualizar(1, direccionInvalida))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("La dirección es obligatoria");

        verify(direccionEnvioRepository, times(1)).existsById(1);
        verify(direccionEnvioRepository, never()).save(any(DireccionEnvio.class));
    }

    @Test
    void testObtenerPorId() {
        when(direccionEnvioRepository.findById(1)).thenReturn(Optional.of(direccionEnvio));

        DireccionEnvio resultado = direccionEnvioService.obtenerPorId(1);

        assertThat(resultado).isNotNull();
        assertThat(resultado.getIdDireccion()).isEqualTo(1);
        verify(direccionEnvioRepository, times(1)).findById(1);
    }

    @Test
    void testObtenerPorIdNoEncontrado() {
        when(direccionEnvioRepository.findById(999)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> direccionEnvioService.obtenerPorId(999))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("no encontrada con ID: 999");

        verify(direccionEnvioRepository, times(1)).findById(999);
    }

    @Test
    void testObtenerTodas() {
        List<DireccionEnvio> direcciones = Arrays.asList(direccionEnvio);
        when(direccionEnvioRepository.findAll()).thenReturn(direcciones);

        List<DireccionEnvio> resultado = direccionEnvioService.obtenerTodas();

        assertThat(resultado).hasSize(1);
        assertThat(resultado.get(0).getIdDireccion()).isEqualTo(1);
        verify(direccionEnvioRepository, times(1)).findAll();
    }

    @Test
    void testObtenerPorUsuario() {
        List<DireccionEnvio> direcciones = Arrays.asList(direccionEnvio);
        when(direccionEnvioRepository.findByIdUsuario(100)).thenReturn(direcciones);

        List<DireccionEnvio> resultado = direccionEnvioService.obtenerPorUsuario(100);

        assertThat(resultado).hasSize(1);
        assertThat(resultado.get(0).getIdUsuario()).isEqualTo(100);
        verify(direccionEnvioRepository, times(1)).findByIdUsuario(100);
    }

    @Test
    void testObtenerPorUsuarioSinIdUsuario() {
        assertThatThrownBy(() -> direccionEnvioService.obtenerPorUsuario(null))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("El ID de usuario es obligatorio");

        verify(direccionEnvioRepository, never()).findByIdUsuario(any());
    }

    @Test
    void testObtenerActivas() {
        List<DireccionEnvio> direcciones = Arrays.asList(direccionEnvio);
        when(direccionEnvioRepository.findByActivo(true)).thenReturn(direcciones);

        List<DireccionEnvio> resultado = direccionEnvioService.obtenerActivas();

        assertThat(resultado).hasSize(1);
        assertThat(resultado.get(0).getActivo()).isTrue();
        verify(direccionEnvioRepository, times(1)).findByActivo(true);
    }

    @Test
    void testObtenerPorUsuarioYActivo() {
        List<DireccionEnvio> direcciones = Arrays.asList(direccionEnvio);
        when(direccionEnvioRepository.findByIdUsuarioAndActivo(100, true)).thenReturn(direcciones);

        List<DireccionEnvio> resultado = direccionEnvioService.obtenerPorUsuarioYActivo(100, true);

        assertThat(resultado).hasSize(1);
        verify(direccionEnvioRepository, times(1)).findByIdUsuarioAndActivo(100, true);
    }

    @Test
    void testEliminar() {
        when(direccionEnvioRepository.existsById(1)).thenReturn(true);
        doNothing().when(direccionEnvioRepository).deleteById(1);

        direccionEnvioService.eliminar(1);

        verify(direccionEnvioRepository, times(1)).existsById(1);
        verify(direccionEnvioRepository, times(1)).deleteById(1);
    }

    @Test
    void testEliminarNoExiste() {
        when(direccionEnvioRepository.existsById(999)).thenReturn(false);

        assertThatThrownBy(() -> direccionEnvioService.eliminar(999))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("no encontrada con ID: 999");

        verify(direccionEnvioRepository, times(1)).existsById(999);
        verify(direccionEnvioRepository, never()).deleteById(any());
    }
}
