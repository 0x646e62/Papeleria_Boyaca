# 🧩 Módulo QA-Roles – Papelería Boyacá

**Versión:** `v1.0-QA-Roles`
**Estado:** ✅ Listo para despliegue
**Framework:** Spring Boot 3.5.7
**Java:** 17
**Arquitectura:** Hexagonal / Ports & Adapters
**Base de datos:** PostgreSQL (Esquema `roles_service`)

---

## 🧠 Descripción

El microservicio **QA-Roles** administra los **roles y permisos** del ecosistema **Papelería Boyacá**.
Forma parte del backend junto con:

* **QA-Usuarios:** gestión de usuarios y autenticación.
* **QA-Autenticación:** login y emisión de tokens JWT.

---

## ⚙️ Tecnologías principales

| Componente       | Versión / Herramienta            |
| ---------------- | -------------------------------- |
| ☕ Java           | 17                               |
| 🌱 Spring Boot   | 3.5.7                            |
| 🐘 PostgreSQL    | 17 (Supabase)                    |
| 🧱 Arquitectura  | Hexagonal (Ports & Adapters)     |
| 🧩 Seguridad     | Spring Security + INTERNAL_TOKEN |
| 🧰 Configuración | Dotenv + .env                    |
| 🧪 Testing       | JUnit 5 / SpringBootTest         |

---

## 🧱 Arquitectura

```
src/
├── domain/           # Modelos y puertos (Role, RoleRepository)
├── application/      # Casos de uso (Create, Update, List, Delete)
├── infrastructure/
│   ├── adapter/      # Adaptadores JPA (RoleRepositoryAdapter)
│   ├── repository/   # Entidad JPA y repositorio Spring
│   ├── config/       # DatabaseConfig con .env
│   └── security/     # Seguridad interna (INTERNAL_TOKEN)
└── web/              # Controladores REST y DTOs
```

---

## 🌐 Endpoints REST

| Método   | Ruta              | Descripción                            |
| -------- | ----------------- | -------------------------------------- |
| `POST`   | `/api/roles`      | Crea un nuevo rol                      |
| `GET`    | `/api/roles`      | Lista todos los roles                  |
| `GET`    | `/api/roles/{id}` | Consulta un rol por ID                 |
| `PUT`    | `/api/roles/{id}` | Actualiza nombre, descripción o estado |
| `DELETE` | `/api/roles/{id}` | Elimina un rol                         |

### 🔐 Seguridad interna

Todas las peticiones deben incluir:

```
Authorization: Bearer papeleria-internal-token-12345
```

---

## 🗄️ Configuración de Base de Datos (Supabase / PostgreSQL)

El esquema `roles_service` y la tabla `roles` se crean automáticamente gracias a Hibernate (`ddl-auto=update`).
Configuración desde `application.properties`:

```properties
spring.application.name=roles
server.port=${SERVER_PORT:8081}
spring.profiles.active=${SPRING_PROFILES_ACTIVE:default}

spring.datasource.url=${DATABASE_URL}
spring.datasource.username=${DATABASE_USERNAME}
spring.datasource.password=${DATABASE_PASSWORD}
spring.datasource.driver-class-name=org.postgresql.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.default_schema=roles_service
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect

internal.api.token=${INTERNAL_TOKEN:papeleria-internal-token-12345}

spring.devtools.restart.enabled=true
spring.main.banner-mode=console
logging.level.org.springframework=${LOGGING_LEVEL}
```

Roles iniciales esperados en la base de datos:

| ID | Nombre  | Descripción            | Activo |
| -- | ------- | ---------------------- | ------ |
| 1  | ADMIN   | Rol con acceso total   | ✅      |
| 2  | CLIENTE | Rol de cliente general | ✅      |

---

## ⚙️ Archivo `.env`

```env
SERVER_PORT=8081
SPRING_PROFILES_ACTIVE=dev

DATABASE_URL=jdbc:postgresql://aws-1-us-east-2.pooler.supabase.com:5432/postgres?sslmode=require
DATABASE_USERNAME=postgres.ueyirclluaselmffkwut
DATABASE_PASSWORD=Contraseña 

INTERNAL_TOKEN=papeleria-internal-token-12345
LOGGING_LEVEL=INFO
```

---

## 🚀 Ejecución local

```bash
./mvnw clean package
java -jar target/roles-0.0.1-SNAPSHOT.jar
```

🌍 La aplicación estará disponible en:
**[http://localhost:8081/api/roles](http://localhost:8081/api/roles)**

---

## 🧪 Pruebas (Postman)

Ejemplo `POST /api/roles`

```json
{
  "name": "ADMIN",
  "description": "Rol con acceso total"
}
```

Header requerido:

```
Authorization: Bearer papeleria-internal-token-12345
```

---

## 🧩 Test de integración

`RoleIntegrationTest.java` verifica el flujo completo:

1. Creación de rol.
2. Consulta por ID.
3. Listado general.
4. Eliminación.

```bash
./mvnw test -Dtest=RoleIntegrationTest
```

Salida esperada:

```
✅ Test completado: flujo de creación, consulta y eliminación verificado correctamente.
```

---

## 🧭 Autoría y rama

| Campo              | Detalle                        |
| ------------------ | ------------------------------ |
| **Rama:**          | `QA-Roles`                     |
| **Responsable:**   | **Laura Yulieth López Albino** |
| **Estado actual:** | ✅ Listo para despliegue        |
| **Versión:**       | `v1.0-QA-Roles`                |
