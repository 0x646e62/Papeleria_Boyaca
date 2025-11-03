package categorias.infrastructure.persistence;

import categorias.infrastructure.persistence.entity.CategoriaEntity;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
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
@DisplayName("Tests Unitarios - CategoriaJpaRepository")
class CategoriaJpaRepositoryTest {

    @Autowired
    private CategoriaJpaRepository repository;

    private CategoriaEntity categoriaEntity;

    @BeforeEach
    void setUp() {
        categoriaEntity = CategoriaEntity.builder()
                .nombre("Papelería")
                .descripcion("Artículos de papelería")
                .activo(true)
                .build();
    }

    @Test
    @DisplayName("Debe guardar una categoría")
    void testGuardarCategoria() {
        CategoriaEntity saved = repository.save(categoriaEntity);

        assertThat(saved).isNotNull();
        assertThat(saved.getIdCategoria()).isNotNull();
        assertThat(saved.getNombre()).isEqualTo("Papelería");
    }

    @Test
    @DisplayName("Debe buscar categoría por ID")
    void testBuscarPorId() {
        CategoriaEntity saved = repository.save(categoriaEntity);

        Optional<CategoriaEntity> found = repository.findById(saved.getIdCategoria());

        assertThat(found).isPresent();
        assertThat(found.get().getNombre()).isEqualTo("Papelería");
    }

    @Test
    @DisplayName("Debe buscar categorías por estado activo")
    void testFindByActivo() {
        repository.save(categoriaEntity);

        CategoriaEntity inactiva = CategoriaEntity.builder()
                .nombre("Inactiva")
                .activo(false)
                .build();
        repository.save(inactiva);

        List<CategoriaEntity> activas = repository.findByActivo(true);

        assertThat(activas).hasSize(1);
        assertThat(activas.get(0).getActivo()).isTrue();
    }

    @Test
    @DisplayName("Debe eliminar una categoría")
    void testEliminarCategoria() {
        CategoriaEntity saved = repository.save(categoriaEntity);
        Integer id = saved.getIdCategoria();

        repository.deleteById(id);

        Optional<CategoriaEntity> found = repository.findById(id);
        assertThat(found).isEmpty();
    }

    @Test
    @DisplayName("Debe verificar existencia de categoría")
    void testExistsById() {
        CategoriaEntity saved = repository.save(categoriaEntity);

        boolean exists = repository.existsById(saved.getIdCategoria());
        boolean notExists = repository.existsById(999);

        assertThat(exists).isTrue();
        assertThat(notExists).isFalse();
    }
}
