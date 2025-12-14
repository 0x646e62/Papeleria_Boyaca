package direccionesenvio.infrastructure.rest;

import direccionesenvio.domain.model.DireccionEnvio;
import direccionesenvio.domain.service.DireccionEnvioService;
import direccionesenvio.infrastructure.security.JwtTokenValidator;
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
@RequiredArgsConstructor
@Tag(name = "Direcciones de Envío", description = "API para gestionar direcciones de envío de usuarios")
public class DireccionEnvioController {

    private final DireccionEnvioService direccionEnvioService;
    private final JwtTokenValidator jwtTokenValidator;

    @Operation(summary = "Crear nueva dirección de envío", description = "Crea una nueva dirección de envío para un usuario. Los clientes solo pueden crear para sí mismos, los administradores para cualquiera.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Dirección creada exitosamente"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - No puede crear direcciones para otros usuarios")
    })
    @PostMapping
    public ResponseEntity<DireccionEnvio> crear(
            @RequestBody DireccionEnvio direccionEnvio,
            @RequestHeader("Authorization") String authHeader) {
        try {
            String token = authHeader.substring(7);
            String rol = jwtTokenValidator.getRoleFromToken(token);
            Integer idUsuarioAutenticado = jwtTokenValidator.getIdUsuarioClaimFromToken(token);

            boolean isAdmin = "ADMIN".equals(rol);

            if (!isAdmin && !idUsuarioAutenticado.equals(direccionEnvio.getIdUsuario())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
            
            DireccionEnvio nuevaDireccion = direccionEnvioService.crear(direccionEnvio);
            return ResponseEntity.status(HttpStatus.CREATED).body(nuevaDireccion);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @Operation(summary = "Actualizar dirección", description = "Actualiza una dirección de envío existente. Los clientes solo pueden actualizar sus propias direcciones, los administradores pueden actualizar cualquiera.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Dirección actualizada exitosamente"),
            @ApiResponse(responseCode = "404", description = "Dirección no encontrada"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - No puede actualizar direcciones de otros usuarios")
    })
    @PutMapping("/{id}")
    public ResponseEntity<DireccionEnvio> actualizar(
            @Parameter(description = "ID de la dirección") @PathVariable Integer id,
            @RequestBody DireccionEnvio direccionEnvio,
            @RequestHeader("Authorization") String authHeader) {
        try {
            DireccionEnvio direccionExistente = direccionEnvioService.obtenerPorId(id);
            
            String token = authHeader.substring(7);
            String rol = jwtTokenValidator.getRoleFromToken(token);
            Integer idUsuarioAutenticado = jwtTokenValidator.getIdUsuarioClaimFromToken(token);

            boolean isAdmin = "ADMIN".equals(rol);

            if (!isAdmin && !idUsuarioAutenticado.equals(direccionExistente.getIdUsuario())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
            
            DireccionEnvio direccionActualizada = direccionEnvioService.actualizar(id, direccionEnvio);
            return ResponseEntity.ok(direccionActualizada);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @Operation(summary = "Obtener dirección por ID", description = "Obtiene una dirección de envío específica por su ID. Los clientes solo pueden ver sus propias direcciones, los administradores pueden ver todas.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Dirección encontrada"),
            @ApiResponse(responseCode = "404", description = "Dirección no encontrada"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - No tiene permiso para ver esta dirección")
    })
    @GetMapping("/{id}")
    public ResponseEntity<DireccionEnvio> obtenerPorId(
            @Parameter(description = "ID de la dirección") @PathVariable Integer id,
            @RequestHeader("Authorization") String authHeader) {
        try {
            DireccionEnvio direccion = direccionEnvioService.obtenerPorId(id);
            
            String token = authHeader.substring(7);
            String rol = jwtTokenValidator.getRoleFromToken(token);
            Integer idUsuarioAutenticado = jwtTokenValidator.getIdUsuarioClaimFromToken(token);

            boolean isAdmin = "ADMIN".equals(rol);

            if (!isAdmin && !idUsuarioAutenticado.equals(direccion.getIdUsuario())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
            
            return ResponseEntity.ok(direccion);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @Operation(summary = "Obtener todas las direcciones", description = "Obtiene la lista completa de direcciones de envío. Requiere rol ADMIN.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Lista de direcciones obtenida exitosamente"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - Solo administradores")
    })
    @GetMapping
    public ResponseEntity<List<DireccionEnvio>> obtenerTodas(
            @RequestHeader("Authorization") String authHeader) {
        String token = authHeader.substring(7);
        String rol = jwtTokenValidator.getRoleFromToken(token);

        if (!"ADMIN".equals(rol)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        
        List<DireccionEnvio> direcciones = direccionEnvioService.obtenerTodas();
        return ResponseEntity.ok(direcciones);
    }

    @Operation(summary = "Obtener direcciones por usuario", description = "Obtiene todas las direcciones de un usuario específico. Los clientes solo pueden ver sus propias direcciones, los administradores pueden ver todas.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Direcciones encontradas"),
            @ApiResponse(responseCode = "400", description = "ID de usuario inválido"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - No tiene permiso para ver estas direcciones")
    })
    @GetMapping("/usuario/{idUsuario}")
    public ResponseEntity<List<DireccionEnvio>> obtenerPorUsuario(
            @Parameter(description = "ID del usuario") @PathVariable Integer idUsuario,
            @RequestHeader("Authorization") String authHeader) {
        try {
            String token = authHeader.substring(7);
            String rol = jwtTokenValidator.getRoleFromToken(token);
            Integer idUsuarioAutenticado = jwtTokenValidator.getIdUsuarioClaimFromToken(token);

            boolean isAdmin = "ADMIN".equals(rol);

            if (!isAdmin && !idUsuarioAutenticado.equals(idUsuario)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }

            List<DireccionEnvio> direcciones = direccionEnvioService.obtenerPorUsuario(idUsuario);
            return ResponseEntity.ok(direcciones);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @Operation(summary = "Obtener direcciones activas", description = "Obtiene todas las direcciones activas del sistema. Requiere rol ADMIN.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Lista de direcciones activas obtenida exitosamente"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - Solo administradores")
    })
    @GetMapping("/activas")
    public ResponseEntity<List<DireccionEnvio>> obtenerActivas(
            @RequestHeader("Authorization") String authHeader) {
        String token = authHeader.substring(7);
        String rol = jwtTokenValidator.getRoleFromToken(token);

        if (!"ADMIN".equals(rol)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        
        List<DireccionEnvio> direcciones = direccionEnvioService.obtenerActivas();
        return ResponseEntity.ok(direcciones);
    }

    @Operation(summary = "Obtener direcciones de usuario por estado", description = "Obtiene direcciones de un usuario filtradas por estado activo/inactivo. Los clientes solo pueden ver sus propias direcciones, los administradores pueden ver todas.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Direcciones encontradas"),
            @ApiResponse(responseCode = "400", description = "Parámetros inválidos"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - No tiene permiso para ver estas direcciones")
    })
    @GetMapping("/usuario/{idUsuario}/activas")
    public ResponseEntity<List<DireccionEnvio>> obtenerPorUsuarioYActivo(
            @Parameter(description = "ID del usuario") @PathVariable Integer idUsuario,
            @Parameter(description = "Estado de la dirección (activo/inactivo)") @RequestParam(defaultValue = "true") Boolean activo,
            @RequestHeader("Authorization") String authHeader) {
        try {
            String token = authHeader.substring(7);
            String rol = jwtTokenValidator.getRoleFromToken(token);
            Integer idUsuarioAutenticado = jwtTokenValidator.getIdUsuarioClaimFromToken(token);

            boolean isAdmin = "ADMIN".equals(rol);

            if (!isAdmin && !idUsuarioAutenticado.equals(idUsuario)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }

            List<DireccionEnvio> direcciones = direccionEnvioService.obtenerPorUsuarioYActivo(idUsuario, activo);
            return ResponseEntity.ok(direcciones);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @Operation(summary = "Eliminar dirección", description = "Elimina una dirección de envío del sistema. Los clientes solo pueden eliminar sus propias direcciones, los administradores pueden eliminar cualquiera.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Dirección eliminada exitosamente"),
            @ApiResponse(responseCode = "404", description = "Dirección no encontrada"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - No puede eliminar direcciones de otros usuarios")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @Parameter(description = "ID de la dirección") @PathVariable Integer id,
            @RequestHeader("Authorization") String authHeader) {
        try {
            DireccionEnvio direccionExistente = direccionEnvioService.obtenerPorId(id);
            
            String token = authHeader.substring(7);
            String rol = jwtTokenValidator.getRoleFromToken(token);
            Integer idUsuarioAutenticado = jwtTokenValidator.getIdUsuarioClaimFromToken(token);

            boolean isAdmin = "ADMIN".equals(rol);

            if (!isAdmin && !idUsuarioAutenticado.equals(direccionExistente.getIdUsuario())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
            }
            
            direccionEnvioService.eliminar(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
