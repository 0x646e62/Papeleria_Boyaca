# 🧩 QA-Autenticacion — Papelería Boyacá

Microservicio de **autenticación** que integra **Supabase Auth** con **PostgreSQL**
para manejar registro, inicio de sesión y validación de tokens dentro del
ecosistema **Papelería Boyacá**.

---

## 🚀 Estructura del Proyecto
src/
├── main/java/com/papeleria/autenticacion
│ ├── domain/ → Modelos y puertos
│ ├── application/ → Casos de uso (AuthService)
│ └── infrastructure/
│ ├── adapter/ → Integraciones (Supabase, PostgreSQL)
│ ├── config/ → SupabaseConfig + .env
│ └── controller/ → Pendiente (Seguridad JWT)
└── test/java/com/papeleria/autenticacion
└── AuthIntegrationTest.java



## ⚙️ Variables de Entorno (.env)
```env
DATABASE_URL=jdbc:postgresql://<host>:5432/papeleria
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=*****
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
SUPABASE_JWT_SECRET=<jwt-secret>
🧪 Pruebas de Integración
Ejecuta:

./mvnw test -Dtest=AuthIntegrationTest
Resultado esperado 🧩


✅ [REGISTER OK] Email: test_...@gmail.com
⚠️ El login falló debido a que el correo no está confirmado (Supabase Auth).
✅ Comportamiento esperado
✅ BUILD SUCCESS
🧱 Tecnologías
Componente	Versión / Herramienta
Java	17
Spring Boot	3.5.x
PostgreSQL	17
Supabase Auth	API v1
BCrypt	Seguridad de contraseñas
Maven + Surefire	Build y testing
Dotenv-Java	Carga de entorno

🧰 Endpoints Planeados (versión API 1)
Método	Ruta	Descripción
POST	/api/auth/register	Registro de usuario nuevo (Supabase + PostgreSQL)
POST	/api/auth/login	Inicio de sesión y emisión de token JWT
GET	/api/auth/validate	Validación de token activo
GET	/api/auth/profile	Datos del usuario autenticado

🧩 Estado del Microservicio
Módulo	Estado	Descripción
AuthService	✅	Casos de uso implementados
SupabaseAuthAdapter	✅	Registro / Login vía Supabase Auth
UsuarioPostgresAdapter	✅	Persistencia local con hash
Tests	✅	Integración real pasando en Supabase
Seguridad JWT	⚙️ Pendiente implementación	
Controller REST	⚙️ Pendiente exposición de endpoints	
Frontend	🚧 Por desarrollar (Vite + React)	

🧩 Equipo y Ramas
QA-Autenticacion → Microservicio de auth

QA-Usuarios → Gestión de usuarios + roles (hereda seguridad JWT)

QA-Roles → Administración de roles y permisos