# 🚀 Frontend & Deployment – Papelería Boyacá# 🌐 API Gateway – Papelería Boyacá



**Rama:** `FrontEnd`  **Versión:** `v1.0-QA-ApiGateway`  

**Propósito:** Frontend React + Orquestación Docker de todos los microservicios  **Estado:** ✅ Estable  

**Estado:** ✅ Activo  **Framework:** Spring Boot 3.5.7  

**Java:** 17  

---**Puerto:** 8080  

**Patrón:** API Gateway / Circuit Breaker

## 📦 Contenido de esta rama

---

Esta rama contiene:

## 🧠 Descripción

1. **Frontend React/TypeScript** - Aplicación web en `frontend/`

2. **Docker Compose** - Orquestación de todos los microserviciosEste módulo implementa el **API Gateway** centralizado para el sistema **Papelería Boyacá**, responsable de:

3. **Scripts de Build** - Construcción automatizada de imágenes Docker

4. **Documentación de Deployment** - Guías de despliegue- Punto de entrada único para todos los microservicios

- Enrutamiento inteligente de peticiones HTTP

---- Circuit Breaker para manejo de fallos (Resilience4j)

- CORS configurado para integración con frontend

## 🎯 Frontend- Logging centralizado de requests

- Fallbacks para servicios no disponibles

### Tecnologías

- **Framework:** React 18 + TypeScript---

- **Build Tool:** Vite

- **Servidor:** Nginx (containerizado)## ⚙️ Tecnologías principales



### Ejecución Local| Componente | Tecnología / Versión |

```bash|-------------|----------------------|

cd frontend| **Framework** | Spring Boot 3.5.7 |

npm install| **API Gateway** | Spring Cloud Gateway |

npm run dev| **Circuit Breaker** | Resilience4j |

```| **Documentación** | SpringDoc OpenAPI 3.0 |

| **Gestor de dependencias** | Maven Wrapper (`./mvnw`) |

### Build para Producción| **Lenguaje** | Java 17 |

```bash

cd frontend---

npm run build

```## 🚀 Ejecución local



---```bash

# Compilar

## 🐳 Docker Compose./mvnw clean package



### Microservicios incluidos# Ejecutar

./mvnw spring-boot:run

| Servicio | Puerto | Imagen |

|----------|--------|--------|# Acceder

| API Gateway | 8080 | papeleria-boyaca/api-gateway |http://localhost:8080

| Categorias | 8081 | papeleria-boyaca/categorias |```

| Productos | 8082 | papeleria-boyaca/productos |

| Pedidos | 8083 | papeleria-boyaca/pedidos |---

| DireccionesEnvio | 8084 | papeleria-boyaca/direccionesenvio |

| Autenticacion | 8085 | papeleria-boyaca/autenticacion |## 🔗 Rutas configuradas

| Usuarios | 8086 | papeleria-boyaca/usuarios |

| Roles | 8087 | papeleria-boyaca/roles || Ruta | Microservicio | Puerto |

|------|--------------|--------|

### Prerequisitos| `/api/categorias/**` | Categorias | 8081 |

| `/api/productos/**` | Productos | 8082 |

1. **Clonar todas las ramas de microservicios**| `/api/pedidos/**` | Pedidos | 8083 |

2. **Crear archivo `.env`** con las credenciales de base de datos| `/api/direcciones/**` | DireccionesEnvio | 8084 |

| `/api/auth/**` | Autenticacion | 8085 |

### Construir todas las imágenes| `/api/usuarios/**` | Usuarios | 8086 |

| `/api/roles/**` | Roles | 8087 |

**Linux/Mac:**

```bash---

chmod +x build-images.sh

./build-images.sh## 📦 Estructura del proyecto

```

```

**Windows PowerShell:**api-gateway/

```powershell├── src/

.\build-images.ps1│   ├── main/

```│   │   ├── java/gateway/

│   │   │   ├── ApiGatewayApplication.java

### Ejecutar todos los servicios│   │   │   ├── infrastructure/

│   │   │   │   ├── config/

```bash│   │   │   │   │   ├── CircuitBreakerConfiguration.java

docker-compose up -d│   │   │   │   │   ├── CorsConfig.java

```│   │   │   │   │   └── OpenApiConfig.java

│   │   │   │   ├── filter/

### Detener todos los servicios│   │   │   │   │   └── LoggingFilter.java

│   │   │   │   └── rest/

```bash│   │   │   │       ├── FallbackController.java

docker-compose down│   │   │   │       └── GatewayController.java

```│   │   │   └── resources/

│   │   │       └── application.properties

### Ver logs├── Dockerfile

├── pom.xml

```bash└── README.md

# Todos los servicios```

docker-compose logs -f

---

# Un servicio específico

docker-compose logs -f api-gateway## 📝 Notas

```

- **Docker**: Archivo `Dockerfile` incluido para containerización

---- **Health Check**: Endpoint `/gateway/health` disponible

- **Swagger**: Documentación API en `/swagger-ui.html`

## 📋 Archivos de configuración│   │   │   └── security/        # Configuración de Spring Security

│   │   └── web/                 # Controladores REST y DTOs

- **`.env`** - Variables de entorno (crear desde `.env.example`)│   └── resources/

- **`docker-compose.yml`** - Orquestación de servicios│       └── application.properties

- **`build-images.sh`** - Script de build para Linux/Mac└── test/

- **`build-images.ps1`** - Script de build para Windows└── java/com/papeleria/usuarios/integration/UsuarioIntegrationTest.java

- **`add-env-files.ps1`** - Distribución automática de `.env`

````

---

---

## 🔧 Workflow recomendado

## 🗄️ Configuración de base de datos

### 1. Desarrollo de un microservicio

```bash### `application.properties`

# Cambiar a la rama del microservicio```properties

git checkout QA-Categoriasspring.application.name=usuarios

cd Categoriasspring.jpa.hibernate.ddl-auto=update

./mvnw spring-boot:runspring.jpa.show-sql=true

```spring.jpa.properties.hibernate.default_schema=usuarios_service

server.port=8082

### 2. Testing de integración completa````

```bash

# Volver a rama Frontend### Esquemas en PostgreSQL

git checkout FrontEnd

```sql

# Construir imágenesCREATE SCHEMA IF NOT EXISTS roles_service AUTHORIZATION postgres;

./build-images.shCREATE SCHEMA IF NOT EXISTS usuarios_service AUTHORIZATION postgres;

```

# Levantar todos los servicios

docker-compose up -dEl esquema `roles_service` debe contener la tabla `roles`:

```

```sql

### 3. Deployment a producciónINSERT INTO roles_service.roles (id, name) VALUES (1, 'ADMIN'), (2, 'CLIENTE');

- Merge de rama `QA-*` a `MS-*` correspondiente```

- CI/CD se encarga del deployment automático

---

---

## 🔒 Seguridad

## 📚 Documentación adicional

Implementación básica con **Spring Security**, habilitando BCrypt:

- **DEPLOYMENT.md** - Guía completa de deployment

- **DOCKER-DEPLOYMENT.md** - Detalles de containerización```java

- **DOCKERFILE-TEMPLATE.md** - Template para nuevos Dockerfiles@Configuration

public class PasswordEncoderConfig {

---    @Bean

    public PasswordEncoder passwordEncoder() {

## 🌐 URLs de acceso        return new BCryptPasswordEncoder();

    }

**Desarrollo local:**}

- Frontend: http://localhost:3000```

- API Gateway: http://localhost:8080

- Swagger Gateway: http://localhost:8080/swagger-ui.htmlContraseñas cifradas automáticamente en el caso de uso:



**Docker:**```java

- Frontend: http://localhost:80usuario.setContrasena(passwordEncoder.encode(usuario.getContrasena()));

- API Gateway: http://localhost:8080```



------



## ⚠️ Nota Importante## 🌐 Endpoints REST



Esta rama NO contiene el código de los microservicios. Cada microservicio vive en su propia rama:| Método   | Endpoint             | Descripción                |

- `QA-ApiGateway` → API Gateway| -------- | -------------------- | -------------------------- |

- `QA-Categorias` → Microservicio Categorías| `POST`   | `/api/usuarios`      | Crea un nuevo usuario      |

- `QA-Productos` → Microservicio Productos| `GET`    | `/api/usuarios`      | Lista todos los usuarios   |

- `QA-Pedidos` → Microservicio Pedidos| `GET`    | `/api/usuarios/{id}` | Consulta un usuario por ID |

- `QA-Usuarios` → Microservicio Usuarios| `PUT`    | `/api/usuarios/{id}` | Actualiza un usuario       |

- etc.| `DELETE` | `/api/usuarios/{id}` | Elimina un usuario         |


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
