package pedidos.infrastructure.rest;

import pedidos.domain.model.Pedido;
import pedidos.domain.model.PedidoEnriquecido;
import pedidos.domain.service.PedidoService;
import pedidos.infrastructure.security.JwtTokenValidator;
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
@RequestMapping("/api/pedidos")
@RequiredArgsConstructor
@Tag(name = "Pedidos", description = "API para gestión de pedidos de la papelería")
public class PedidoController {

    private final PedidoService pedidoService;
    private final JwtTokenValidator jwtTokenValidator;

    @Operation(summary = "Crear un nuevo pedido", description = "Crea un nuevo pedido con sus detalles")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Pedido creado exitosamente",
            content = @Content(schema = @Schema(implementation = Pedido.class))),
        @ApiResponse(responseCode = "400", description = "Datos inválidos", content = @Content)
    })
    @PostMapping
    public ResponseEntity<Pedido> crear(
            @Parameter(description = "Datos del pedido a crear", required = true)
            @RequestBody Pedido pedido) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pedidoService.crear(pedido));
    }

    @Operation(summary = "Obtener pedido por ID", description = "Obtiene los detalles completos de un pedido con información de usuario y productos")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Pedido encontrado"),
        @ApiResponse(responseCode = "404", description = "Pedido no encontrado")
    })
    @GetMapping("/{id}")
    public ResponseEntity<PedidoEnriquecido> obtener(
            @Parameter(description = "ID del pedido", required = true)
            @PathVariable Integer id) {
        return ResponseEntity.ok(pedidoService.obtenerPedidoEnriquecido(id));
    }

    @Operation(summary = "Listar todos los pedidos", description = "Obtiene un listado de todos los pedidos con información de usuario y productos")
    @ApiResponse(responseCode = "200", description = "Listado de pedidos obtenido exitosamente")
    @GetMapping
    public ResponseEntity<List<PedidoEnriquecido>> obtenerTodos() {
        return ResponseEntity.ok(pedidoService.obtenerTodosPedidosEnriquecidos());
    }

    @Operation(summary = "Listar pedidos por usuario", description = "Obtiene los pedidos de un usuario específico. Los clientes solo pueden ver sus propios pedidos, los administradores pueden ver todos.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Listado de pedidos del usuario"),
        @ApiResponse(responseCode = "403", description = "Acceso denegado - No tiene permiso para ver estos pedidos")
    })
    @GetMapping("/usuario/{idUsuario}")
    public ResponseEntity<List<Pedido>> obtenerPorUsuario(
            @Parameter(description = "ID del usuario", required = true)
            @PathVariable Integer idUsuario,
            @RequestHeader("Authorization") String authHeader) {

        String token = authHeader.substring(7);
        String rol = jwtTokenValidator.getRoleFromToken(token);
        Integer idUsuarioAutenticado = jwtTokenValidator.getIdUsuarioClaimFromToken(token);

        boolean isAdmin = "ADMIN".equals(rol);

        if (!isAdmin && !idUsuarioAutenticado.equals(idUsuario)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return ResponseEntity.ok(pedidoService.obtenerPorUsuario(idUsuario));
    }

    @Operation(summary = "Listar pedidos por estado", description = "Obtiene pedidos filtrados por estado")
    @ApiResponse(responseCode = "200", description = "Listado de pedidos por estado")
    @GetMapping("/estado/{estado}")
    public ResponseEntity<List<Pedido>> obtenerPorEstado(
            @Parameter(description = "Estado del pedido (PENDIENTE, PROCESANDO, ENVIADO, ENTREGADO, CANCELADO)", required = true)
            @PathVariable String estado) {
        return ResponseEntity.ok(pedidoService.obtenerPorEstado(estado));
    }

    @Operation(summary = "Actualizar estado del pedido", description = "Cambia el estado de un pedido")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Estado actualizado exitosamente"),
        @ApiResponse(responseCode = "404", description = "Pedido no encontrado")
    })
    @PatchMapping("/{id}/estado")
    public ResponseEntity<Pedido> actualizarEstado(
            @Parameter(description = "ID del pedido", required = true)
            @PathVariable Integer id,
            @Parameter(description = "Nuevo estado del pedido", required = true)
            @RequestParam String estado) {
        return ResponseEntity.ok(pedidoService.actualizarEstado(id, estado));
    }

    @Operation(summary = "Cancelar pedido", description = "Cancela un pedido cambiando su estado a CANCELADO")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Pedido cancelado exitosamente"),
        @ApiResponse(responseCode = "404", description = "Pedido no encontrado")
    })
    @PatchMapping("/{id}/cancelar")
    public ResponseEntity<Pedido> cancelar(
            @Parameter(description = "ID del pedido a cancelar", required = true)
            @PathVariable Integer id) {
        return ResponseEntity.ok(pedidoService.cancelar(id));
    }

    @Operation(summary = "Eliminar pedido", description = "Elimina un pedido y sus detalles")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Pedido eliminado exitosamente"),
        @ApiResponse(responseCode = "404", description = "Pedido no encontrado")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @Parameter(description = "ID del pedido a eliminar", required = true)
            @PathVariable Integer id) {
        pedidoService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
