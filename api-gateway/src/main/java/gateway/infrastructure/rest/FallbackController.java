package gateway.infrastructure.rest;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

/**
 * Controlador de fallback para manejar errores de Circuit Breaker
 * Arquitectura Hexagonal - Infrastructure Layer (REST)
 */
@Slf4j
@RestController
@RequestMapping("/fallback")
public class FallbackController {

    @GetMapping("/categorias")
    public ResponseEntity<Map<String, Object>> categoriasFallback() {
        return createFallbackResponse("categorias");
    }

    @GetMapping("/productos")
    public ResponseEntity<Map<String, Object>> productosFallback() {
        return createFallbackResponse("productos");
    }

    @GetMapping("/pedidos")
    public ResponseEntity<Map<String, Object>> pedidosFallback() {
        return createFallbackResponse("pedidos");
    }

    @GetMapping("/direcciones")
    public ResponseEntity<Map<String, Object>> direccionesFallback() {
        return createFallbackResponse("direcciones");
    }

    @GetMapping("/auth")
    public ResponseEntity<Map<String, Object>> authFallback() {
        return createFallbackResponse("auth");
    }

    @GetMapping("/usuarios")
    public ResponseEntity<Map<String, Object>> usuariosFallback() {
        return createFallbackResponse("usuarios");
    }

    @GetMapping("/roles")
    public ResponseEntity<Map<String, Object>> rolesFallback() {
        return createFallbackResponse("roles");
    }

    @GetMapping("/{service}")
    public ResponseEntity<Map<String, Object>> genericFallback(@PathVariable String service) {
        return createFallbackResponse(service);
    }

    private ResponseEntity<Map<String, Object>> createFallbackResponse(String serviceName) {
        log.warn("⚠️ Circuit Breaker activated for service: {}", serviceName);
        
        Map<String, Object> response = new HashMap<>();
        response.put("error", "Service Temporarily Unavailable");
        response.put("service", serviceName);
        response.put("message", "El servicio de " + serviceName + " no está disponible en este momento. Por favor, intente más tarde.");
        response.put("timestamp", LocalDateTime.now());
        response.put("status", HttpStatus.SERVICE_UNAVAILABLE.value());
        
        return ResponseEntity
                .status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(response);
    }
}
