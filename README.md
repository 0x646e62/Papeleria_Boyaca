# 🌐 API Gateway – Papelería Boyacá

**Versión:** `v1.0-QA-ApiGateway`  
**Estado:** ✅ Estable  
**Framework:** Spring Boot 3.5.7  
**Java:** 17  
**Puerto:** 8080  
**Patrón:** API Gateway / Circuit Breaker

---

## 🧠 Descripción

Este módulo implementa el **API Gateway** centralizado para el sistema **Papelería Boyacá**, responsable de:

- Punto de entrada único para todos los microservicios
- Enrutamiento inteligente de peticiones HTTP
- Circuit Breaker para manejo de fallos (Resilience4j)
- CORS configurado para integración con frontend
- Logging centralizado de requests
- Fallbacks para servicios no disponibles

---

## ⚙️ Tecnologías principales

| Componente | Tecnología / Versión |
|-------------|----------------------|
| **Framework** | Spring Boot 3.5.7 |
| **API Gateway** | Spring Cloud Gateway |
| **Circuit Breaker** | Resilience4j |
| **Documentación** | SpringDoc OpenAPI 3.0 |
| **Gestor de dependencias** | Maven Wrapper (`./mvnw`) |
| **Lenguaje** | Java 17 |

---

## 🚀 Ejecución local

```bash
# Compilar
./mvnw clean package

# Ejecutar
./mvnw spring-boot:run

# Acceder
http://localhost:8080
```

---

## 🔗 Rutas configuradas

| Ruta | Microservicio | Puerto |
|------|--------------|--------|
| `/api/categorias/**` | Categorias | 8081 |
| `/api/productos/**` | Productos | 8082 |
| `/api/pedidos/**` | Pedidos | 8083 |
| `/api/direcciones/**` | DireccionesEnvio | 8084 |
| `/api/auth/**` | Autenticacion | 8085 |
| `/api/usuarios/**` | Usuarios | 8086 |
| `/api/roles/**` | Roles | 8087 |

---

## 📦 Estructura del proyecto

```
api-gateway/
├── src/
│   ├── main/
│   │   ├── java/gateway/
│   │   │   ├── ApiGatewayApplication.java
│   │   │   ├── infrastructure/
│   │   │   │   ├── config/
│   │   │   │   │   ├── CircuitBreakerConfiguration.java
│   │   │   │   │   ├── CorsConfig.java
│   │   │   │   │   └── OpenApiConfig.java
│   │   │   │   ├── filter/
│   │   │   │   │   └── LoggingFilter.java
│   │   │   │   └── rest/
│   │   │   │       ├── FallbackController.java
│   │   │   │       └── GatewayController.java
│   │   │   └── resources/
│   │   │       └── application.properties
├── Dockerfile
├── pom.xml
└── README.md
```

---

## 📝 Notas

- **Docker**: Archivo `Dockerfile` incluido para containerización
- **Health Check**: Endpoint `/gateway/health` disponible
- **Swagger**: Documentación API en `/swagger-ui.html`
│   │   │   └── security/        # Configuración de Spring Security
│   │   └── web/                 # Controladores REST y DTOs
│   └── resources/
│       └── application.properties
└── test/
└── java/com/papeleria/usuarios/integration/UsuarioIntegrationTest.java

````

---

## 🗄️ Configuración de base de datos

### `application.properties`
```properties
spring.application.name=usuarios
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.default_schema=usuarios_service
server.port=8082
````

### Esquemas en PostgreSQL

```sql
CREATE SCHEMA IF NOT EXISTS roles_service AUTHORIZATION postgres;
CREATE SCHEMA IF NOT EXISTS usuarios_service AUTHORIZATION postgres;
```

El esquema `roles_service` debe contener la tabla `roles`:

```sql
INSERT INTO roles_service.roles (id, name) VALUES (1, 'ADMIN'), (2, 'CLIENTE');
```

---

## 🔒 Seguridad

Implementación básica con **Spring Security**, habilitando BCrypt:

```java
@Configuration
public class PasswordEncoderConfig {
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
```

Contraseñas cifradas automáticamente en el caso de uso:

```java
usuario.setContrasena(passwordEncoder.encode(usuario.getContrasena()));
```

---

## 🌐 Endpoints REST

| Método   | Endpoint             | Descripción                |
| -------- | -------------------- | -------------------------- |
| `POST`   | `/api/usuarios`      | Crea un nuevo usuario      |
| `GET`    | `/api/usuarios`      | Lista todos los usuarios   |
| `GET`    | `/api/usuarios/{id}` | Consulta un usuario por ID |
| `PUT`    | `/api/usuarios/{id}` | Actualiza un usuario       |
| `DELETE` | `/api/usuarios/{id}` | Elimina un usuario         |

### Ejemplo `POST /api/usuarios`

```json
{
  "nombre": "Laura Mendoza",
  "email": "laura@boyaca.com",
  "contrasena": "123456",
  "idRol": 1
}
```

Respuesta:

```json
{
  "id": 5,
  "nombre": "Laura Mendoza",
  "email": "laura@boyaca.com",
  "idRol": 1,
  "activo": true,
  "fechaCreacion": "2025-10-25T22:48:00"
}
```

---

## 🧪 Pruebas de integración

Archivo: `src/test/java/com/papeleria/usuarios/UsuarioIntegrationTest.java`

Ejecutar:

```bash
./mvnw test
```

Resultado esperado:

```
BUILD SUCCESS
Tests run: 2, Failures: 0, Errors: 0
```

El test verifica:

* Creación de usuario.
* Cifrado de contraseña.
* Listado y eliminación.
* Integración con rol existente.

---

## 🚀 Despliegue local

```bash
./mvnw clean package
java -jar target/usuarios-0.0.1-SNAPSHOT.jar
```

La aplicación se ejecutará en:

> 🌍 `http://localhost:8082`

---

## 🧭 Autoría y rama

| Campo              | Detalle                                                              |
| ------------------ | -------------------------------------------------------------------- |
| **Rama:**          | `QA-Usuarios`                                                        |
| **Responsable:**   | **Laura Yulieth López Albino**                                    |
| **Estado actual:** | ✅ Completa (backend funcional y probado, con cifrado de contraseñas) |



📦 Papelería Boyacá – Microservicios

* QA-Roles → Laura López - Completa (pendiente JWT)
* QA-Usuarios → Laura López - Completa y probada
* QA-Autenticación → En desarrollo
