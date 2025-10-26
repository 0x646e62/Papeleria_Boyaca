# 🧩 Módulo QA-Usuarios – Papelería Boyacá

**Versión:** `v1.0-QA-Usuarios`  
**Estado:** ✅ Estable y probado  
**Framework:** Spring Boot 3.5.7  
**Java:** 17  
**Arquitectura:** Hexagonal / Ports & Adapters  
**Base de datos:** PostgreSQL (esquemas `roles_service` y `usuarios_service`)

---

## 🧠 Descripción

Este módulo implementa el **backend del microservicio de gestión de usuarios** para el sistema **Papelería Boyacá**, responsable de:

- Creación, actualización, consulta y eliminación de usuarios.
- Asociación de usuarios con roles del esquema `roles_service`.
- Cifrado seguro de contraseñas (BCrypt).
- Exposición de endpoints REST para integración con otros servicios (como Autenticación).
- Pruebas automáticas de integración exitosas (`mvn test`).

---

## ⚙️ Tecnologías principales

| Componente | Tecnología / Versión |
|-------------|----------------------|
| **Framework** | Spring Boot 3.5.7 |
| **Seguridad** | Spring Security (BCryptPasswordEncoder) |
| **ORM / JPA** | Hibernate 6.6.x |
| **Testing** | JUnit 5 + SpringBootTest |
| **Gestor de dependencias** | Maven Wrapper (`./mvnw`) |
| **Base de datos** | PostgreSQL 17.4 |
| **Lenguaje** | Java 17 |

---

## 🧱 Arquitectura Hexagonal

```

src/
├── main/
│   ├── java/com/papeleria/usuarios/
│   │   ├── domain/
│   │   │   ├── model/           # Entidades de dominio (Usuario)
│   │   │   └── ports/           # Interfaces: UsuarioRepository, RoleRepository
│   │   ├── application/         # Casos de uso (Create, Update, List, Delete)
│   │   │   └── usecase/
│   │   ├── infrastructure/      # Adaptadores a base de datos y seguridad
│   │   │   ├── repository/      # JPA Entities y Repositorios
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
