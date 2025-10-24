# 🧩 Papelería Boyacá – Microservicio `QA-Roles`

## 📘 Descripción general
Este microservicio gestiona la **creación, consulta, actualización y eliminación de roles** dentro del ecosistema **Papelería Boyacá**.  
Sigue la **arquitectura hexagonal (Ports & Adapters)**, está implementado con **Spring Boot 3 + PostgreSQL (Supabase)** y preparado para integrar **seguridad JWT** en fases posteriores.

---

## 🧱 Arquitectura del proyecto

```
src/
├── main/
│   ├── java/com/papeleria/roles/
│   │   ├── domain/
│   │   │   ├── model/Role.java
│   │   │   └── ports/RoleRepository.java
│   │   ├── application/
│   │   │   └── RoleService.java, RoleUseCases.java
│   │   ├── infrastructure/
│   │   │   ├── adapter/RoleRepositoryAdapter.java
│   │   │   ├── repository/JpaRoleRepository.java, RoleEntity.java
│   │   │   └── config/DatabaseConfig.java
│   │   └── web/
│   │       ├── RoleController.java
│   │       └── dto/RoleRequest.java, RoleResponse.java
│   └── resources/
│       ├── application.properties
│       └── .env
└── test/
    └── java/com/papeleria/roles/RoleIntegrationTest.java
```

---

## ⚙️ Dependencias principales
- **Spring Boot Starter Web**
- **Spring Boot Starter Data JPA**
- **Spring Boot Starter Security** *(activo, configuración JWT pendiente)*
- **PostgreSQL Driver**
- **Dotenv-Java** (para variables de entorno)
- **Lombok**
- **Spring Boot DevTools**

---

## 🔗 Configuración de conexión (.env)

```env
SPRING_DATASOURCE_URL=jdbc:postgresql://aws-1-us-east-2.pooler.supabase.com:5432/postgres?sslmode=require
SPRING_DATASOURCE_USERNAME=postgres.ueyirclluaselmffkwut
SPRING_DATASOURCE_PASSWORD=AtlantisUsta@123

SPRING_JPA_HIBERNATE_DDL_AUTO=update
SPRING_JPA_SHOW_SQL=true
SPRING_JPA_PROPERTIES_HIBERNATE_DEFAULT_SCHEMA=roles_service

SERVER_PORT=8081
```

El archivo `DatabaseConfig.java` carga automáticamente estas variables y configura la conexión con Supabase.

---

## 🧪 Pruebas e integración
El test `RoleIntegrationTest` verifica el flujo:
- Creación de un rol.
- Consulta de roles almacenados.
- Eliminación de roles de prueba.

Todos los tests se ejecutaron exitosamente:

```bash
./mvnw test
# Resultado:
# BUILD SUCCESS
# Tests run: 2, Failures: 0, Errors: 0
```

📋 *Nota:* Las pruebas de endpoints REST (Postman) **no se ejecutaron** aún, debido a la protección activa de Spring Security.

---

## 🔐 Estado de seguridad
Actualmente, Spring Security está activo con configuración predeterminada.  
Por ello, los endpoints responden con `401 Unauthorized` hasta que se implemente autenticación JWT.

---

## 🚀 Próximos pasos (Fase 2 – Seguridad JWT)
1. Crear `User` y `AuthController` para login.
2. Implementar `JwtService` (generar/validar tokens).
3. Configurar `SecurityConfig` y `JwtAuthenticationFilter`.
4. Proteger `/api/roles/**` mediante `Bearer Token`.
5. Probar autenticación completa desde Postman.

---

## 🧠 Endpoints REST disponibles
| Método | Ruta | Descripción |
|--------|------|--------------|
| `POST` | `/api/roles` | Crea un nuevo rol |
| `GET` | `/api/roles` | Lista todos los roles |
| `GET` | `/api/roles/{id}` | Obtiene un rol por ID |
| `PUT` | `/api/roles/{id}` | Actualiza un rol |
| `DELETE` | `/api/roles/{id}` | Elimina un rol |

📌 *Requieren JWT una vez implementada la seguridad.*

---

## 🧩 Estado general

| Módulo | Estado | Notas |
|---------|---------|-------|
| Dominio | ✅ | Entidad `Role` completa |
| Aplicación | ✅ | `RoleService` implementado |
| Infraestructura | ✅ | Conexión a Supabase funcional |
| Web / REST | ✅ | Endpoints funcionales |
| Seguridad | ⚙️ Pendiente | Se agregará JWT en la siguiente fase |
| Test | ✅ | Flujo CRUD validado |

---

## 💾 Comandos útiles

```bash
# Compilar proyecto
./mvnw clean compile

# Ejecutar localmente
./mvnw spring-boot:run

# Ejecutar pruebas automáticas
./mvnw test
```

---

## 🧭 Autoría y rama

**Rama:** `QA-Roles`  
**Responsable:** Laura López 
**Estado actual:** ✅ Completa (pendiente seguridad JWT)
