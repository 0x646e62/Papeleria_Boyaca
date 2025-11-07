# 🧩 QA-Autenticación — Papelería Boyacá

Microservicio encargado de la **autenticación centralizada** del ecosistema **Papelería Boyacá**, integrando **Supabase Auth** con **Spring Boot 3.5** y **PostgreSQL 17**, para la emisión y validación de **tokens JWT compatibles con Fernet/Base64** y la gestión de registro e inicio de sesión de usuarios.

---

## ⚙️ Variables de entorno (`.env`)

```env
# ===============================
# 🔹 SUPABASE CONFIGURACIÓN
# ===============================
SUPABASE_URL=https://ueyirclluaselmffkwut.supabase.co
SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
SUPABASE_JWT_SECRET=3JaED+EIxPU17XGblEOe/MLRLA45Lwm3IZh1F1cbGIUpc7izSYYOJhqSSgewRsndlh+MCHr9WIA9VSNaka51rg==

# ===============================
# 🔹 CONEXIÓN A POSTGRES SUPABASE
# ===============================
DATABASE_URL=jdbc:postgresql://aws-1-us-east-2.pooler.supabase.com:5432/postgres?sslmode=require
DATABASE_USERNAME=postgres.ueyirclluaselmffkwut
DATABASE_PASSWORD=<contraseña>

# ===============================
# 🔹 CONFIGURACIÓN DEL SERVICIO
# ===============================
SERVER_PORT=8083
SPRING_PROFILES_ACTIVE=dev
INTERNAL_TOKEN=papeleria-internal-token-12345
USUARIOS_SERVICE_URL=http://localhost:8082/api/usuarios
```

---

## 🧠 Descripción general

- Generación y validación de tokens JWT (Fernet Base64 URL-safe)  
- Integración directa con Supabase Auth (vía API REST)  
- Comunicación segura con el microservicio de usuarios  
- Almacenamiento opcional en PostgreSQL para persistir sesiones  

---

## 🧱 Arquitectura

```
src/
├── main/java/com/papeleria/autenticacion/
│   ├── domain/           # Modelos y puertos
│   ├── application/      # Casos de uso (AuthService)
│   └── infrastructure/
│       ├── adapter/      # Integraciones (Supabase, PostgreSQL)
│       ├── config/       # Carga dotenv, SupabaseConfig
│       ├── controller/   # Controladores REST /api/auth/*
│       └── security/     # JwtUtils + filtros internos
└── test/java/.../AuthIntegrationTest.java
```

---

## 🌐 Endpoints principales

| Método | Ruta                   | Descripción |
|--------|------------------------|--------------|
| `POST` | `/api/auth/register`   | Registro de nuevo usuario en Supabase |
| `POST` | `/api/auth/login`      | Inicio de sesión → devuelve JWT |
| `GET`  | `/api/auth/validate`   | Verifica validez del token |
| `GET`  | `/api/auth/profile`    | Obtiene el usuario autenticado |

**Ejemplo de respuesta de login**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 3600,
  "user": { "email": "laura@gmail.com" }
}
```

---

## 🧪 Pruebas

```bash
./mvnw test -Dtest=AuthIntegrationTest
```
Resultado esperado:
```
✅ LOGIN OK  -> Token generado correctamente
✅ VALIDATE OK -> Token válido y decodificado
BUILD SUCCESS
```

---

## 🧰 Stack técnico

| Componente | Versión / Herramienta |
|-------------|----------------------|
| ☕ Java | 17 |
| 🌱 Spring Boot | 3.5.x |
| 🐘 PostgreSQL | 17 |
| 🔐 Supabase Auth | v1 |
| 🔑 JWT (Base64 Fernet) | JJWT 0.12.x |
| 🧂 BCrypt | Password Encoder |
| 🌿 Dotenv-Java | Carga de entorno |
| 🧩 Maven + Surefire | Build y testing |

---

## 🧭 Estado del microservicio

| Módulo | Estado | Descripción |
|--------|--------|-------------|
| 🔐 JWT Base64 | ✅ | Firma y validación Fernet operativas |
| 🔗 Supabase Auth | ✅ | Login y registro correctos |
| 🧩 Integración Usuarios | ✅ | Comunicación con QA-Usuarios |
| 🧪 Pruebas | ✅ | Pasan todas las pruebas de login/validate |
| 📄 Controller | ✅ | Endpoints funcionales v1 |
| 🧱 Seguridad | ✅ | Filtros y tokens internos activos |

---

## ✍️ Autoría y rama

| Campo | Valor |
|-------|-------|
| **Rama:** | `QA-Autenticacion` |
| **Responsable:** | **Laura Yulieth López Albino** |
| **Estado actual:** | ✅ Estable y probado con JWT unificado |
