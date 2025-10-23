# 🏪 API Papelería Boyacá - Categorías y Productos

Microservicios para la gestión de categorías y productos con **Arquitectura Hexagonal**.

## 🚀 Cómo Ejecutar el Proyecto

### Opción 1: Desde IntelliJ IDEA (Recomendado)

1. Abre el proyecto en IntelliJ
2. Espera a que IntelliJ descargue las dependencias de Maven automáticamente
3. Busca el archivo `CategoriasApplication.java`
4. Click derecho → **Run 'CategoriasApplication'**

### Opción 2: Desde Terminal con Maven Wrapper

```bash
# Dar permisos de ejecución al wrapper
chmod +x mvnw

# Compilar el proyecto
./mvnw clean install

# Ejecutar la aplicación
./mvnw spring-boot:run
```

### Opción 3: Ejecutar el JAR compilado

```bash
./mvnw clean package
java -jar target/Categorias-0.0.1-SNAPSHOT.jar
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

### Categorías

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/categorias` | Crear categoría |
| GET | `/api/categorias` | Listar todas |
| GET | `/api/categorias/{id}` | Obtener por ID |
| GET | `/api/categorias/activas` | Listar activas |
| PUT | `/api/categorias/{id}` | Actualizar |
| DELETE | `/api/categorias/{id}` | Eliminar |

### Productos

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/productos` | Crear producto |
| GET | `/api/productos` | Listar todos |
| GET | `/api/productos/{id}` | Obtener por ID |
| GET | `/api/productos/categoria/{idCategoria}` | Por categoría |
| GET | `/api/productos/activos` | Listar activos |
| PUT | `/api/productos/{id}` | Actualizar |
| PATCH | `/api/productos/{id}/stock?cantidad=10` | Actualizar stock |
| DELETE | `/api/productos/{id}` | Eliminar |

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

### Crear un producto

```bash
curl -X POST http://localhost:8081/api/productos \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Cuaderno Norma 100 Hojas",
    "descripcion": "Cuaderno cuadriculado con espiral",
    "precio": 5000,
    "stock": 50,
    "imagenUrl": "https://example.com/cuaderno.jpg",
    "idCategoria": 1
  }'
```

### Listar todas las categorías

```bash
curl http://localhost:8081/api/categorias
```

### Obtener productos de una categoría

```bash
curl http://localhost:8081/api/productos/categoria/1
```

### Actualizar stock de un producto

```bash
curl -X PATCH "http://localhost:8081/api/productos/1/stock?cantidad=10"
```

## 🗄️ Base de Datos

- **Proveedor**: Supabase (PostgreSQL)
- **Schema**: `ms_productos_cat`
- **Tablas**: `categorias`, `productos`

## 🏗️ Arquitectura Hexagonal

```
proyecto/
├── domain/              # Lógica de negocio (núcleo)
│   ├── model/          # Entidades del dominio
│   ├── repository/     # Puertos de salida
│   └── service/        # Servicios de dominio
│
├── application/         # Casos de uso
│   └── usecase/
│
└── infrastructure/      # Adaptadores
    ├── persistence/     # Implementación BD
    │   ├── entity/     # Entidades JPA
    │   └── ...
    ├── rest/           # Controladores REST
    └── config/         # Configuraciones
```

## 🛠️ Tecnologías

- ☕ Java 17
- 🍃 Spring Boot 3.5.7
- 🗃️ Spring Data JPA
- 🐘 PostgreSQL (Supabase)
- 📚 SpringDoc OpenAPI 3 (Swagger)
- 🔧 Lombok
- 🎯 Maven

## 📌 Configuración

Revisa `application.properties` para:
- Puerto del servidor
- Conexión a Supabase
- Configuración de JPA
- Configuración de Swagger

## ✅ Verificar que funciona

1. Ejecuta el proyecto
2. Abre tu navegador en `http://localhost:8081/swagger-ui.html`
3. Verás la interfaz de Swagger con todos los endpoints documentados
4. Puedes probar cada endpoint directamente desde Swagger
5. Swagger muestra ejemplos de JSON para cada operación

## 🔍 Solución de Problemas

### Error: "mvn: command not found"
**Solución**: Usa `./mvnw` en lugar de `mvn`

### Error: "Permission denied"
**Solución**: Ejecuta `chmod +x mvnw`

### IntelliJ no encuentra las clases de Swagger
**Solución**: 
1. Click derecho en el proyecto → Maven → Reload Project
2. O ejecuta: `./mvnw clean install` desde terminal

### Error de conexión a la base de datos
**Solución**: Verifica que las credenciales en `application.properties` sean correctas

## 📦 Subir a GitHub

```bash
# Ms-Categorias
git checkout -b Ms-Categorias
git add .
git commit -m "feat: Implementar Ms-Categorias con arquitectura hexagonal y Swagger"
git push origin Ms-Categorias

# Ms-Productos  
git checkout -b Ms-Productos
git add .
git commit -m "feat: Implementar Ms-Productos con arquitectura hexagonal y Swagger"
git push origin Ms-Productos
```

## 🎨 Estructura del Schema de Supabase

### Tabla: categorias
- `id_categoria` (int4, PK)
- `nombre` (varchar)
- `descripcion` (text)
- `activo` (bool)

### Tabla: productos
- `id_producto` (int4, PK)
- `nombre` (varchar)
- `descripcion` (text)
- `precio` (numeric)
- `stock` (int4)
- `imagen_url` (varchar)
- `id_categoria` (int4, FK → categorias)
- `activo` (bool)
- `fecha_creacion` (timestamp)

---

**Desarrollado con ❤️ para Papelería Boyacá**

