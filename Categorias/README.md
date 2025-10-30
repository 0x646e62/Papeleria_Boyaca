# 🏪 API Papelería Boyacá - Microservicio de Categorías

Microservicio independiente para la gestión de categorías de productos con **Arquitectura Hexagonal**.

## 🚀 Cómo Ejecutar el Proyecto

### ⚙️ Configuración Inicial (Variables de Entorno)

**Antes de ejecutar el proyecto**, debes configurar las variables de entorno:

1. Copia el archivo de ejemplo:
```bash
cp .env.example .env
```

2. Edita `.env` y actualiza la contraseña:
```env
DB_PASSWORD=TU_PASSWORD_REAL_AQUI
```

> 📖 Para más detalles sobre variables de entorno, consulta [ENV_SETUP.md](ENV_SETUP.md)

### Opción 1: Desde IntelliJ IDEA (Recomendado)

1. Abre el proyecto en IntelliJ
2. Asegúrate de tener el archivo `.env` configurado
3. Espera a que IntelliJ descargue las dependencias de Maven automáticamente
4. Busca el archivo `CategoriasApplication.java`
5. Click derecho → **Run 'CategoriasApplication'**

### Opción 2: Desde Terminal con Maven Wrapper

```bash
# Dar permisos de ejecución al wrapper
chmod +x mvnw

# Compilar el proyecto
./mvnw clean install

# Ejecutar la aplicación
./mvnw spring-boot:run
```

## 📖 Acceder a la Documentación Swagger

Una vez que el servidor esté ejecutándose en el puerto **8081**, accede a:

### **Swagger UI (Interfaz Interactiva)**
```
http://localhost:8081/swagger-ui.html
```

### **OpenAPI JSON**
```
http://localhost:8081/api-docs
```

## 🎯 Endpoints Disponibles

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/categorias` | Crear categoría |
| GET | `/api/categorias` | Listar todas |
| GET | `/api/categorias/{id}` | Obtener por ID |
| GET | `/api/categorias/activas` | Listar activas |
| PUT | `/api/categorias/{id}` | Actualizar |
| DELETE | `/api/categorias/{id}` | Eliminar |

## 📝 Ejemplos de Uso con cURL

### Crear una categoría

```bash
curl -X POST http://localhost:8081/api/categorias \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Cuadernos",
    "descripcion": "Cuadernos de diferentes tipos y tamaños"
  }'
```

### Listar todas las categorías

```bash
curl http://localhost:8081/api/categorias
```

### Listar solo categorías activas

```bash
curl http://localhost:8081/api/categorias/activas
```

### Actualizar una categoría

```bash
curl -X PUT http://localhost:8081/api/categorias/1 \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Cuadernos Premium",
    "descripcion": "Cuadernos de alta calidad",
    "activo": true
  }'
```

### Eliminar una categoría

```bash
curl -X DELETE http://localhost:8081/api/categorias/1
```

## 🗄️ Base de Datos

- **Proveedor**: Supabase (PostgreSQL)
- **Schema**: `ms_categorias`
- **Tabla**: `categorias`

### Estructura de la Tabla:
- `id_categoria` (int4, PK)
- `nombre` (varchar(100))
- `descripcion` (text)
- `activo` (boolean)

## 🏗️ Arquitectura Hexagonal

```
categorias/
├── CategoriasApplication.java   # Aplicación principal
├── domain/                      # Capa de Dominio (Reglas de negocio)
│   ├── model/
│   │   └── Categoria.java      # Entidad del dominio
│   ├── repository/
│   │   └── CategoriaRepository.java  # Puerto de salida
│   └── service/
│       └── CategoriaService.java     # Lógica de negocio
│
└── infrastructure/              # Capa de Infraestructura (Adaptadores)
    ├── config/
    │   └── OpenApiConfig.java  # Configuración de Swagger
    ├── persistence/
    │   ├── entity/
    │   │   └── CategoriaEntity.java      # Entidad JPA
    │   ├── CategoriaJpaRepository.java   # Repositorio Spring Data
    │   └── CategoriaRepositoryImpl.java  # Implementación del puerto
    └── rest/
        └── CategoriaController.java      # Controlador REST
```

## 🛠️ Tecnologías

- ☕ Java 17
- 🍃 Spring Boot 3.5.7
- 🗃️ Spring Data JPA
- 🐘 PostgreSQL (Supabase)
- 📚 SpringDoc OpenAPI 3 (Swagger)
- 🔧 Lombok
- 🎯 Maven

## 🔐 Seguridad

- ✅ Las credenciales están en variables de entorno (archivo `.env`)
- ✅ El archivo `.env` está en `.gitignore` (no se sube a Git)
- ✅ Solo se sube `.env.example` con valores de ejemplo

## 📦 Variables de Entorno

| Variable | Descripción | Requerido |
|----------|-------------|-----------|
| `DB_HOST` | Host de Supabase | ✅ |
| `DB_USERNAME` | Usuario de la BD | ✅ |
| `DB_PASSWORD` | Contraseña de la BD | ✅ |
| `SERVER_PORT` | Puerto del servidor | ❌ (default: 8081) |

Ver [ENV_SETUP.md](ENV_SETUP.md) para la lista completa.

## ✅ Verificar que funciona

1. Ejecuta el proyecto con `./mvnw spring-boot:run`
2. Abre tu navegador en `http://localhost:8081/swagger-ui.html`
3. Verás la interfaz de Swagger con todos los endpoints de Categorías
4. Puedes probar cada endpoint directamente desde Swagger

## 🔍 Solución de Problemas

### Error: "mvn: command not found"
**Solución**: Usa `./mvnw` en lugar de `mvn`

### Error: "Permission denied"
**Solución**: Ejecuta `chmod +x mvnw`

### IntelliJ no encuentra las clases
**Solución**: 
1. Click derecho en el proyecto → Maven → Reload Project
2. O ejecuta: `./mvnw clean install`

### Error de conexión a la base de datos
**Solución**: Verifica que las credenciales en `.env` sean correctas

## 🔗 Microservicios Relacionados

- **Ms-Productos**: Ver repositorio/rama separada para el microservicio de productos
- **Otros microservicios**: Ver ramas `QA-*` en el repositorio

---

**Desarrollado con ❤️ para Papelería Boyacá**
