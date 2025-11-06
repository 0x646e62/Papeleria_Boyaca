package productos.domain.service;

import productos.domain.model.Producto;
import productos.domain.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductoService {

    private final ProductoRepository productoRepository;

    public Producto crear(Producto producto) {
        // Valores por defecto
        if (producto.getActivo() == null) {
            producto.setActivo(true);
        }
        if (producto.getPrecio() == null) {
            producto.setPrecio(java.math.BigDecimal.ZERO);
        }
        if (producto.getStock() == null) {
            producto.setStock(-1); // Sin control de stock
        }
        producto.setFechaCreacion(LocalDateTime.now());
        return productoRepository.save(producto);
    }

    public Producto actualizar(Integer id, Producto producto) {
        if (!productoRepository.existsById(id)) {
            throw new RuntimeException("Producto no encontrado con ID: " + id);
        }
        producto.setIdProducto(id);
        return productoRepository.save(producto);
    }

    public Producto obtenerPorId(Integer id) {
        return productoRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Producto no encontrado con ID: " + id));
    }

    public List<Producto> obtenerTodos() {
        return productoRepository.findAll();
    }

    public List<Producto> obtenerActivos() {
        return productoRepository.findByActivo(true);
    }

    public List<Producto> obtenerPorCategoria(Integer idCategoria) {
        return productoRepository.findByIdCategoria(idCategoria);
    }

    public List<Producto> obtenerActivosPorCategoria(Integer idCategoria) {
        return productoRepository.findByActivoAndIdCategoria(true, idCategoria);
    }

    public void eliminar(Integer id) {
        if (!productoRepository.existsById(id)) {
            throw new RuntimeException("Producto no encontrado con ID: " + id);
        }
        productoRepository.deleteById(id);
    }

    public Producto actualizarPrecio(Integer id, java.math.BigDecimal nuevoPrecio) {
        Producto producto = obtenerPorId(id);
        producto.setPrecio(nuevoPrecio);
        return productoRepository.save(producto);
    }

    public Producto actualizarStock(Integer id, Integer nuevoStock) {
        Producto producto = obtenerPorId(id);
        producto.setStock(nuevoStock);
        return productoRepository.save(producto);
    }
}
