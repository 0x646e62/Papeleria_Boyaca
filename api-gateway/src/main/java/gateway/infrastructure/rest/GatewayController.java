package gateway.infrastructure.rest;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * Controlador de Health Check del Gateway
 * Arquitectura Hexagonal - Infrastructure Layer (REST)
 */
@RestController
@RequestMapping("/gateway")
@Tag(name = "Gateway", description = "API Gateway Health & Info")
public class GatewayController {

    @Operation(summary = "Health Check", description = "Verifica el estado del API Gateway")
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "UP");
        response.put("service", "API Gateway");
        response.put("timestamp", LocalDateTime.now());
        response.put("version", "1.0.0");
        
        return ResponseEntity.ok(response);
    }

    @Operation(summary = "Gateway Info", description = "Información sobre las rutas configuradas")
    @GetMapping("/info")
    public ResponseEntity<Map<String, Object>> info() {
        Map<String, Object> response = new HashMap<>();
        response.put("name", "Papelería Boyacá API Gateway");
        response.put("description", "Punto de entrada único para todos los microservicios");
        response.put("version", "1.0.0");
        
        Map<String, String> routes = new HashMap<>();
        routes.put("/api/categorias/**", "Categorias Service (8081)");
        routes.put("/api/productos/**", "Productos Service (8082)");
        routes.put("/api/pedidos/**", "Pedidos Service (8083)");
        routes.put("/api/direcciones/**", "Direcciones Service (8084)");
        routes.put("/api/auth/**", "Autenticacion Service (8085)");
        routes.put("/api/usuarios/**", "Usuarios Service (8086)");
        routes.put("/api/roles/**", "Roles Service (8087)");
        
        response.put("routes", routes);
        response.put("features", new String[]{
            "Circuit Breaker",
            "Load Balancing",
            "CORS",
            "Logging",
            "Rate Limiting"
        });
        
        return ResponseEntity.ok(response);
    }
}
