package direccionesenvio.infrastructure.rest;

import direccionesenvio.domain.model.DireccionEnvio;
import direccionesenvio.domain.service.DireccionEnvioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/direcciones-envio")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
@Tag(name = "Direcciones de Envío", description = "API para gestionar direcciones de envío de usuarios")
public class DireccionEnvioController {

    private final DireccionEnvioService direccionEnvioService;

    @Operation(summary = "Crear nueva dirección de envío", description = "Crea una nueva dirección de envío para un usuario")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Dirección creada exitosamente"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos")
    })
    @PostMapping
    public ResponseEntity<DireccionEnvio> crear(@RequestBody DireccionEnvio direccionEnvio) {
        try {
            DireccionEnvio nuevaDireccion = direccionEnvioService.crear(direccionEnvio);
            return ResponseEntity.status(HttpStatus.CREATED).body(nuevaDireccion);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @Operation(summary = "Actualizar dirección", description = "Actualiza una dirección de envío existente")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Dirección actualizada exitosamente"),
            @ApiResponse(responseCode = "404", description = "Dirección no encontrada")
    })
    @PutMapping("/{id}")
    public ResponseEntity<DireccionEnvio> actualizar(
            @Parameter(description = "ID de la dirección") @PathVariable Integer id,
            @RequestBody DireccionEnvio direccionEnvio) {
        try {
            DireccionEnvio direccionActualizada = direccionEnvioService.actualizar(id, direccionEnvio);
            return ResponseEntity.ok(direccionActualizada);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @Operation(summary = "Obtener dirección por ID", description = "Obtiene una dirección de envío específica por su ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Dirección encontrada"),
            @ApiResponse(responseCode = "404", description = "Dirección no encontrada")
    })
    @GetMapping("/{id}")
    public ResponseEntity<DireccionEnvio> obtenerPorId(
            @Parameter(description = "ID de la dirección") @PathVariable Integer id) {
        try {
            DireccionEnvio direccion = direccionEnvioService.obtenerPorId(id);
            return ResponseEntity.ok(direccion);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @Operation(summary = "Obtener todas las direcciones", description = "Obtiene la lista completa de direcciones de envío")
    @ApiResponse(responseCode = "200", description = "Lista de direcciones obtenida exitosamente")
    @GetMapping
    public ResponseEntity<List<DireccionEnvio>> obtenerTodas() {
        List<DireccionEnvio> direcciones = direccionEnvioService.obtenerTodas();
        return ResponseEntity.ok(direcciones);
    }

    @Operation(summary = "Obtener direcciones por usuario", description = "Obtiene todas las direcciones de un usuario específico")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Direcciones encontradas"),
            @ApiResponse(responseCode = "400", description = "ID de usuario inválido")
    })
    @GetMapping("/usuario/{idUsuario}")
    public ResponseEntity<List<DireccionEnvio>> obtenerPorUsuario(
            @Parameter(description = "ID del usuario") @PathVariable Integer idUsuario) {
        try {
            List<DireccionEnvio> direcciones = direccionEnvioService.obtenerPorUsuario(idUsuario);
            return ResponseEntity.ok(direcciones);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @Operation(summary = "Obtener direcciones activas", description = "Obtiene todas las direcciones activas del sistema")
    @ApiResponse(responseCode = "200", description = "Lista de direcciones activas obtenida exitosamente")
    @GetMapping("/activas")
    public ResponseEntity<List<DireccionEnvio>> obtenerActivas() {
        List<DireccionEnvio> direcciones = direccionEnvioService.obtenerActivas();
        return ResponseEntity.ok(direcciones);
    }

    @Operation(summary = "Obtener direcciones de usuario por estado", description = "Obtiene direcciones de un usuario filtradas por estado activo/inactivo")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Direcciones encontradas"),
            @ApiResponse(responseCode = "400", description = "Parámetros inválidos")
    })
    @GetMapping("/usuario/{idUsuario}/activas")
    public ResponseEntity<List<DireccionEnvio>> obtenerPorUsuarioYActivo(
            @Parameter(description = "ID del usuario") @PathVariable Integer idUsuario,
            @Parameter(description = "Estado de la dirección (activo/inactivo)") @RequestParam(defaultValue = "true") Boolean activo) {
        try {
            List<DireccionEnvio> direcciones = direccionEnvioService.obtenerPorUsuarioYActivo(idUsuario, activo);
            return ResponseEntity.ok(direcciones);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @Operation(summary = "Eliminar dirección", description = "Elimina una dirección de envío del sistema")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Dirección eliminada exitosamente"),
            @ApiResponse(responseCode = "404", description = "Dirección no encontrada")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @Parameter(description = "ID de la dirección") @PathVariable Integer id) {
        try {
            direccionEnvioService.eliminar(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
