# Seguridad - Autenticación JWT

## Descripción General

El microservicio de Pedidos utiliza autenticación **JWT (JSON Web Token) stateless** con tokens generados por Supabase Auth. Los tokens se validan localmente usando la clave secreta compartida, sin necesidad de llamar al servicio de autenticación en cada petición.

## Flujo de Autenticación

```
┌─────────┐           ┌──────────────┐           ┌────────────┐
│ Cliente │           │   Supabase   │           │   Pedidos  │
└────┬────┘           │     Auth     │           │     API    │
     │                └──────┬───────┘           └─────┬──────┘
     │                       │                         │
     │  POST /api/auth/login │                         │
     ├──────────────────────>│                         │
     │  (email, password)    │                         │
     │                       │                         │
     │  200 OK + JWT token   │                         │
     │<──────────────────────┤                         │
     │                       │                         │
     │                       │                         │
     │  GET /api/pedidos     │                         │
     │  Authorization: Bearer <JWT>                    │
     ├─────────────────────────────────────────────────>│
     │                       │                         │
     │                       │    Valida JWT localmente│
     │                       │    (firma HMAC SHA-256) │
     │                       │                         │
     │  200 OK + datos       │                         │
     │<─────────────────────────────────────────────────┤
     │                       │                         │
```

## Componentes de Seguridad

### 1. JwtConfig
**Ubicación:** `infrastructure/config/JwtConfig.java`

Lee la configuración JWT desde variables de entorno:
- `supabase.url`: URL de la instancia de Supabase
- `supabase.jwt-secret`: Clave secreta para validar tokens JWT (mínimo 256 bits)

### 2. JwtTokenValidator
**Ubicación:** `infrastructure/security/JwtTokenValidator.java`

Valida tokens JWT usando:
- **Algoritmo:** HMAC SHA-256
- **Verificaciones:**
  - Firma válida (usando la clave secreta compartida)
  - Token no expirado
  - Estructura JWT correcta

**Métodos principales:**
- `validateToken(String token)`: Valida la firma y expiración
- `getUserIdFromToken(String token)`: Extrae el ID de usuario (claim `sub`)
- `getEmailFromToken(String token)`: Extrae el email (claim `email`)

### 3. JwtAuthenticationFilter
**Ubicación:** `infrastructure/security/JwtAuthenticationFilter.java`

Filtro que intercepta todas las peticiones HTTP:
1. Extrae el token del header `Authorization: Bearer <token>`
2. Valida el token usando `JwtTokenValidator`
3. Crea un `UsernamePasswordAuthenticationToken` con el rol `ROLE_USER`
4. Establece la autenticación en el `SecurityContext`
5. Continúa con la cadena de filtros

### 4. SecurityConfig
**Ubicación:** `infrastructure/config/SecurityConfig.java`

Configuración de Spring Security:
- **Sesiones:** STATELESS (sin sesión HTTP)
- **CSRF:** Deshabilitado (tokens JWT son stateless)
- **Endpoints públicos:**
  - `/swagger-ui/**` - Documentación de la API
  - `/v3/api-docs/**` - Especificación OpenAPI
  - `/actuator/health` - Health check
- **Endpoints protegidos:** Todos los demás requieren autenticación

## Uso de la API

### 1. Obtener Token JWT

**Endpoint:** `POST /api/auth/login` (Servicio de Autenticación)

```bash
curl -X POST https://auth-service-url/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@example.com",
    "password": "tu-contraseña"
  }'
```

**Respuesta:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user-uuid",
    "email": "usuario@example.com"
  }
}
```

### 2. Usar Token en Peticiones

Incluye el token en el header `Authorization` con el prefijo `Bearer`:

```bash
curl -X GET http://localhost:8083/api/pedidos \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### 3. Ejemplos de Peticiones Autenticadas

**Crear un pedido:**
```bash
curl -X POST http://localhost:8083/api/pedidos \
  -H "Authorization: Bearer <tu-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "idUsuario": 1,
    "detalles": [
      {
        "idProducto": 101,
        "cantidad": 2,
        "subtotal": 29.99
      }
    ]
  }'
```

**Listar pedidos:**
```bash
curl -X GET http://localhost:8083/api/pedidos \
  -H "Authorization: Bearer <tu-token>"
```

**Actualizar estado:**
```bash
curl -X PATCH http://localhost:8083/api/pedidos/1/estado?nuevoEstado=ENVIADO \
  -H "Authorization: Bearer <tu-token>"
```

## Variables de Entorno

### Producción
Configura estas variables en tu entorno de producción:

```bash
# URL de Supabase
SUPABASE_URL=https://tu-proyecto.supabase.co

# Clave secreta JWT (obtener desde Supabase Project Settings > API > JWT Secret)
SUPABASE_JWT_SECRET=tu-clave-secreta-jwt-de-256-bits
```

### Testing
Para pruebas, el perfil `test` usa valores dummy configurados en `application-test.properties`:

```properties
supabase.url=https://test.supabase.co
supabase.jwt-secret=test-secret-key-for-jwt-validation-at-least-256-bits-long-aaaaaaaaaaaaaaaa
```

## Estructura del Token JWT

Un token JWT válido de Supabase contiene estos claims principales:

```json
{
  "sub": "user-uuid",           // ID del usuario (Subject)
  "email": "user@example.com",  // Email del usuario
  "role": "authenticated",      // Rol de Supabase
  "iat": 1699000000,           // Issued at (timestamp)
  "exp": 1699003600            // Expiration (timestamp)
}
```

## Manejo de Errores

### 401 Unauthorized
Token ausente o inválido:
```json
{
  "timestamp": "2025-11-03T20:15:30",
  "status": 401,
  "error": "Unauthorized",
  "message": "Token JWT inválido o ausente",
  "path": "/api/pedidos"
}
```

### 403 Forbidden
Token válido pero sin permisos suficientes:
```json
{
  "timestamp": "2025-11-03T20:15:30",
  "status": 403,
  "error": "Forbidden",
  "message": "Acceso denegado",
  "path": "/api/pedidos"
}
```

## Testing

### Tests con Autenticación Simulada

Los tests usan `@WithMockUser` para simular usuarios autenticados:

```java
@Test
@WithMockUser(username = "test-user", roles = {"USER"})
void testCrearPedido_DebeRetornar201() {
    // El test se ejecuta como un usuario autenticado
    mockMvc.perform(post("/api/pedidos")
        .contentType(MediaType.APPLICATION_JSON)
        .content(pedidoJson))
        .andExpect(status().isCreated());
}
```

### Configuración de Tests

- **Perfil:** `test`
- **Autenticación:** Simulada con `@WithMockUser`
- **JWT Secret:** Valor dummy de 256 bits
- **Cobertura:** 100% (44/44 tests pasando)

## Seguridad Adicional

### Buenas Prácticas Implementadas

1. **Stateless Sessions:** No se almacena estado en el servidor
2. **CSRF Disabled:** Innecesario con autenticación JWT stateless
3. **HTTPS Required:** Usar HTTPS en producción para proteger tokens
4. **Token Expiration:** Tokens expiran automáticamente (configurado en Supabase)
5. **Secret Key Security:** Clave secreta de al menos 256 bits

### Recomendaciones

- 🔒 **Nunca expongas el JWT secret** en repositorios públicos
- 🔒 **Usa HTTPS** en producción para cifrar tokens en tránsito
- 🔒 **Implementa refresh tokens** para tokens de larga duración
- 🔒 **Monitorea tokens expirados** y maneja la renovación en el cliente
- 🔒 **Implementa rate limiting** por usuario autenticado
- 🔒 **Registra intentos de acceso no autorizado** para auditoría

## Arquitectura Hexagonal

La seguridad sigue los principios de arquitectura hexagonal:

```
Domain (Núcleo)
  └─ No depende de detalles de seguridad

Infrastructure (Adaptadores)
  ├─ config/
  │  ├─ JwtConfig.java           (Configuración)
  │  └─ SecurityConfig.java      (Spring Security)
  └─ security/
     ├─ JwtTokenValidator.java   (Validación de tokens)
     └─ JwtAuthenticationFilter.java (Interceptor HTTP)
```

## Referencias

- [JWT.io](https://jwt.io/) - Decodificador y documentación JWT
- [Supabase Auth Docs](https://supabase.com/docs/guides/auth) - Documentación de autenticación
- [Spring Security Reference](https://docs.spring.io/spring-security/reference/) - Documentación oficial
- [RFC 7519 - JWT Specification](https://tools.ietf.org/html/rfc7519) - Especificación JWT

---

**Última actualización:** 2025-11-03  
**Versión:** 1.0.0
