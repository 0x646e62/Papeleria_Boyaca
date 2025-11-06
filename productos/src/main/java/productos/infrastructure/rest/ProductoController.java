package productos.infrastructure.rest;

import productos.domain.model.Producto;
import productos.domain.service.ProductoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/productos")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Tag(name = "Productos", description = "API para gestión de productos de la papelería")
public class ProductoController {

    private final ProductoService productoService;

    @Operation(summary = "Crear un nuevo producto", description = "Crea un nuevo producto en el sistema")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Producto creado exitosamente",
            content = @Content(schema = @Schema(implementation = Producto.class))),
        @ApiResponse(responseCode = "400", description = "Datos inválidos", content = @Content)
    })
    @PostMapping
    public ResponseEntity<Producto> crear(
            @Parameter(description = "Datos del producto a crear", required = true)
            @RequestBody Producto producto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productoService.crear(producto));
    }

    @Operation(summary = "Actualizar producto", description = "Actualiza un producto existente por su ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Producto actualizado exitosamente"),
        @ApiResponse(responseCode = "404", description = "Producto no encontrado")
    })
    @PutMapping("/{id}")
    public ResponseEntity<Producto> actualizar(
            @Parameter(description = "ID del producto", required = true)
            @PathVariable Integer id,
            @Parameter(description = "Nuevos datos del producto", required = true)
            @RequestBody Producto producto) {
        return ResponseEntity.ok(productoService.actualizar(id, producto));
    }

    @Operation(summary = "Obtener producto por ID", description = "Obtiene los detalles de un producto específico")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Producto encontrado"),
        @ApiResponse(responseCode = "404", description = "Producto no encontrado")
    })
    @GetMapping("/{id}")
    public ResponseEntity<Producto> obtener(
            @Parameter(description = "ID del producto", required = true)
            @PathVariable Integer id) {
        return ResponseEntity.ok(productoService.obtenerPorId(id));
    }

    @Operation(summary = "Listar todos los productos", description = "Obtiene un listado de todos los productos")
    @ApiResponse(responseCode = "200", description = "Listado de productos obtenido exitosamente")
    @GetMapping
    public ResponseEntity<List<Producto>> obtenerTodos() {
        return ResponseEntity.ok(productoService.obtenerTodos());
    }

    @Operation(summary = "Listar productos activos", description = "Obtiene solo los productos que están activos")
    @ApiResponse(responseCode = "200", description = "Listado de productos activos")
    @GetMapping("/activos")
    public ResponseEntity<List<Producto>> obtenerActivos() {
        return ResponseEntity.ok(productoService.obtenerActivos());
    }

    @Operation(summary = "Listar productos por categoría", description = "Obtiene todos los productos de una categoría específica")
    @ApiResponse(responseCode = "200", description = "Listado de productos de la categoría")
    @GetMapping("/categoria/{idCategoria}")
    public ResponseEntity<List<Producto>> obtenerPorCategoria(
            @Parameter(description = "ID de la categoría", required = true)
            @PathVariable Integer idCategoria) {
        return ResponseEntity.ok(productoService.obtenerPorCategoria(idCategoria));
    }

    @Operation(summary = "Listar productos activos por categoría", description = "Obtiene los productos activos de una categoría específica")
    @ApiResponse(responseCode = "200", description = "Listado de productos activos de la categoría")
    @GetMapping("/activos/categoria/{idCategoria}")
    public ResponseEntity<List<Producto>> obtenerActivosPorCategoria(
            @Parameter(description = "ID de la categoría", required = true)
            @PathVariable Integer idCategoria) {
        return ResponseEntity.ok(productoService.obtenerActivosPorCategoria(idCategoria));
    }

    @Operation(summary = "Actualizar precio del producto", description = "Actualiza el precio de un producto")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Precio actualizado exitosamente"),
        @ApiResponse(responseCode = "404", description = "Producto no encontrado")
    })
    @PatchMapping("/{id}/precio")
    public ResponseEntity<Producto> actualizarPrecio(
            @Parameter(description = "ID del producto", required = true)
            @PathVariable Integer id,
            @Parameter(description = "Nuevo precio del producto", required = true)
            @RequestParam java.math.BigDecimal precio) {
        return ResponseEntity.ok(productoService.actualizarPrecio(id, precio));
    }

    @Operation(summary = "Actualizar stock del producto", description = "Actualiza la cantidad en stock de un producto")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Stock actualizado exitosamente"),
        @ApiResponse(responseCode = "404", description = "Producto no encontrado")
    })
    @PatchMapping("/{id}/stock")
    public ResponseEntity<Producto> actualizarStock(
            @Parameter(description = "ID del producto", required = true)
            @PathVariable Integer id,
            @Parameter(description = "Nueva cantidad en stock", required = true)
            @RequestParam Integer stock) {
        return ResponseEntity.ok(productoService.actualizarStock(id, stock));
    }

    @Operation(summary = "Verificar disponibilidad", description = "Verifica si hay stock disponible para una cantidad específica")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Verificación realizada exitosamente"),
        @ApiResponse(responseCode = "404", description = "Producto no encontrado")
    })
    @GetMapping("/{id}/disponibilidad")
    public ResponseEntity<java.util.Map<String, Object>> verificarDisponibilidad(
            @Parameter(description = "ID del producto", required = true)
            @PathVariable Integer id,
            @Parameter(description = "Cantidad requerida", required = true)
            @RequestParam Integer cantidad) {
        Producto producto = productoService.obtenerPorId(id);
        
        java.util.Map<String, Object> response = new java.util.HashMap<>();
        response.put("idProducto", producto.getIdProducto());
        response.put("nombre", producto.getNombre());
        response.put("precio", producto.getPrecio());
        response.put("stockActual", producto.getStock());
        response.put("cantidadSolicitada", cantidad);
        response.put("disponible", producto.tieneStockDisponible(cantidad));
        response.put("controlaStock", producto.controlaStock());
        response.put("tienePrecio", producto.tienePrecioDefinido());
        
        return ResponseEntity.ok(response);
    }

    @Operation(summary = "Eliminar producto", description = "Elimina un producto por su ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Producto eliminado exitosamente"),
        @ApiResponse(responseCode = "404", description = "Producto no encontrado")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @Parameter(description = "ID del producto a eliminar", required = true)
            @PathVariable Integer id) {
        productoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
