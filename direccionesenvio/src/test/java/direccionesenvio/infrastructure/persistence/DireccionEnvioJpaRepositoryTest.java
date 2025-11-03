package direccionesenvio.infrastructure.persistence;

import direccionesenvio.domain.model.DireccionEnvio;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@ActiveProfiles("test")
class DireccionEnvioJpaRepositoryTest {

    @Autowired
    private DireccionEnvioJpaRepository repository;

    private DireccionEnvio direccionEnvio1;
    private DireccionEnvio direccionEnvio2;

    @BeforeEach
    void setUp() {
        repository.deleteAll();

        direccionEnvio1 = DireccionEnvio.builder()
                .idUsuario(100)
                .direccion("Calle 123")
                .ciudad("Bogotá")
                .pais("Colombia")
                .codigoPostal("110111")
                .activo(true)
                .build();

        direccionEnvio2 = DireccionEnvio.builder()
                .idUsuario(100)
                .direccion("Carrera 456")
                .ciudad("Medellín")
                .pais("Colombia")
                .codigoPostal("050001")
                .activo(false)
                .build();
    }

    @Test
    void testGuardarDireccionEnvio() {
        DireccionEnvio guardada = repository.save(direccionEnvio1);

        assertThat(guardada).isNotNull();
        assertThat(guardada.getIdDireccion()).isNotNull();
        assertThat(guardada.getDireccion()).isEqualTo("Calle 123");
    }

    @Test
    void testBuscarPorId() {
        DireccionEnvio guardada = repository.save(direccionEnvio1);

        Optional<DireccionEnvio> encontrada = repository.findById(guardada.getIdDireccion());

        assertThat(encontrada).isPresent();
        assertThat(encontrada.get().getDireccion()).isEqualTo("Calle 123");
    }

    @Test
    void testFindByIdUsuario() {
        repository.save(direccionEnvio1);
        repository.save(direccionEnvio2);

        List<DireccionEnvio> direcciones = repository.findByIdUsuario(100);

        assertThat(direcciones).hasSize(2);
        assertThat(direcciones).extracting(DireccionEnvio::getIdUsuario).containsOnly(100);
    }

    @Test
    void testFindByActivo() {
        repository.save(direccionEnvio1);
        repository.save(direccionEnvio2);

        List<DireccionEnvio> activas = repository.findByActivo(true);
        List<DireccionEnvio> inactivas = repository.findByActivo(false);

        assertThat(activas).hasSize(1);
        assertThat(activas.get(0).getActivo()).isTrue();
        assertThat(inactivas).hasSize(1);
        assertThat(inactivas.get(0).getActivo()).isFalse();
    }

    @Test
    void testFindByIdUsuarioAndActivo() {
        repository.save(direccionEnvio1);
        repository.save(direccionEnvio2);

        List<DireccionEnvio> activasUsuario100 = repository.findByIdUsuarioAndActivo(100, true);
        List<DireccionEnvio> inactivasUsuario100 = repository.findByIdUsuarioAndActivo(100, false);

        assertThat(activasUsuario100).hasSize(1);
        assertThat(activasUsuario100.get(0).getDireccion()).isEqualTo("Calle 123");
        assertThat(inactivasUsuario100).hasSize(1);
        assertThat(inactivasUsuario100.get(0).getDireccion()).isEqualTo("Carrera 456");
    }

    @Test
    void testActualizarDireccionEnvio() {
        DireccionEnvio guardada = repository.save(direccionEnvio1);
        guardada.setCiudad("Cali");

        DireccionEnvio actualizada = repository.save(guardada);

        assertThat(actualizada.getCiudad()).isEqualTo("Cali");
    }

    @Test
    void testEliminarDireccionEnvio() {
        DireccionEnvio guardada = repository.save(direccionEnvio1);
        Integer id = guardada.getIdDireccion();

        repository.deleteById(id);

        Optional<DireccionEnvio> encontrada = repository.findById(id);
        assertThat(encontrada).isEmpty();
    }

    @Test
    void testContarTodasLasDirecciones() {
        repository.save(direccionEnvio1);
        repository.save(direccionEnvio2);

        long count = repository.count();

        assertThat(count).isEqualTo(2);
    }
}
