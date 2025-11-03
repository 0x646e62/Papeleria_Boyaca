package productos.infrastructure.persistence;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;
import productos.domain.model.Producto;
import productos.infrastructure.persistence.entity.ProductoEntity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@ActiveProfiles("test")
@DisplayName("Tests de Repositorio - ProductoJpaRepository")
class ProductoJpaRepositoryTest {

    @Autowired
    private ProductoJpaRepository productoJpaRepository;

    private ProductoEntity productoEntity;

    @BeforeEach
    void setUp() {
        productoJpaRepository.deleteAll();

        productoEntity = ProductoEntity.builder()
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
    @DisplayName("Debe guardar un producto correctamente")
    void testGuardarProducto() {
        ProductoEntity saved = productoJpaRepository.save(productoEntity);

        assertThat(saved.getIdProducto()).isNotNull();
        assertThat(saved.getNombre()).isEqualTo("Cuaderno Norma");
        assertThat(saved.getPrecio()).isEqualByComparingTo(new BigDecimal("15000.00"));
        assertThat(saved.getActivo()).isTrue();
    }

    @Test
    @DisplayName("Debe encontrar productos activos")
    void testFindByActivo() {
        productoJpaRepository.save(productoEntity);

        ProductoEntity inactivo = ProductoEntity.builder()
                .nombre("Producto Inactivo")
                .precio(new BigDecimal("5000.00"))
                .stock(10)
                .idCategoria(1)
                .activo(false)
                .fechaCreacion(LocalDateTime.now())
                .build();
        productoJpaRepository.save(inactivo);

        List<ProductoEntity> activos = productoJpaRepository.findByActivo(true);

        assertThat(activos).hasSize(1);
        assertThat(activos.get(0).getNombre()).isEqualTo("Cuaderno Norma");
    }

    @Test
    @DisplayName("Debe encontrar productos por categoría")
    void testFindByIdCategoria() {
        productoJpaRepository.save(productoEntity);

        ProductoEntity otraCategoria = ProductoEntity.builder()
                .nombre("Lapicero")
                .precio(new BigDecimal("2000.00"))
                .stock(100)
                .idCategoria(2)
                .activo(true)
                .fechaCreacion(LocalDateTime.now())
                .build();
        productoJpaRepository.save(otraCategoria);

        List<ProductoEntity> categoria1 = productoJpaRepository.findByIdCategoria(1);

        assertThat(categoria1).hasSize(1);
        assertThat(categoria1.get(0).getIdCategoria()).isEqualTo(1);
    }

    @Test
    @DisplayName("Debe encontrar productos activos por categoría")
    void testFindByActivoAndIdCategoria() {
        productoJpaRepository.save(productoEntity);

        ProductoEntity inactivoMismaCategoria = ProductoEntity.builder()
                .nombre("Producto Inactivo Cat 1")
                .precio(new BigDecimal("8000.00"))
                .stock(15)
                .idCategoria(1)
                .activo(false)
                .fechaCreacion(LocalDateTime.now())
                .build();
        productoJpaRepository.save(inactivoMismaCategoria);

        List<ProductoEntity> resultado = productoJpaRepository.findByActivoAndIdCategoria(true, 1);

        assertThat(resultado).hasSize(1);
        assertThat(resultado.get(0).getActivo()).isTrue();
        assertThat(resultado.get(0).getIdCategoria()).isEqualTo(1);
    }

    @Test
    @DisplayName("Debe eliminar un producto")
    void testEliminarProducto() {
        ProductoEntity saved = productoJpaRepository.save(productoEntity);
        Integer id = saved.getIdProducto();

        productoJpaRepository.deleteById(id);

        assertThat(productoJpaRepository.existsById(id)).isFalse();
    }

    @Test
    @DisplayName("Debe verificar existencia por ID")
    void testExistsById() {
        ProductoEntity saved = productoJpaRepository.save(productoEntity);

        assertThat(productoJpaRepository.existsById(saved.getIdProducto())).isTrue();
        assertThat(productoJpaRepository.existsById(9999)).isFalse();
    }
}
