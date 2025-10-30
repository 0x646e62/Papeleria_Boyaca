# Resumen de Configuración - Microservicios

## ✅ Estructura Completada

### 📁 Proyecto Categorías
**Ubicación:** `/home/dnb/projects/Practicas/Categorias`

**Configuración:**
- **Puerto:** 8081
- **Schema:** `ms_categorias`
- **Tabla:** `categorias`
- **Conexión:** Supabase PostgreSQL

**Entidad:**
```java
@Table(name = "categorias", schema = "ms_categorias")
```

---

### 📁 Proyecto Productos
**Ubicación:** `/home/dnb/projects/Practicas/productos`

**Configuración:**
- **Puerto:** 8082
- **Schema:** `ms_productos`
- **Tabla:** `productos`
- **Conexión:** Supabase PostgreSQL

**Entidad:**
```java
@Table(name = "productos", schema = "ms_productos")
```

---

## 🔧 Archivos .env

Ambos proyectos comparten la misma configuración de base de datos:

```env
DB_HOST=aws-1-us-east-2.pooler.supabase.com
DB_PORT=5432
DB_NAME=postgres
DB_USERNAME=postgres.ueyirclluaselmffkwut
DB_PASSWORD=AtlantisUsta@123
JPA_DDL_AUTO=none
JPA_SHOW_SQL=true
```

---

## 🚀 Comandos para Ejecutar

### Categorías (Puerto 8081)
```bash
cd /home/dnb/projects/Practicas/Categorias
./mvnw spring-boot:run
```

### Productos (Puerto 8082)
```bash
cd /home/dnb/projects/Practicas/productos
./mvnw spring-boot:run
```

---

## 📊 Endpoints Disponibles

### Categorías
- API: `http://localhost:8081/api/categorias`
- Swagger: `http://localhost:8081/swagger-ui.html`

### Productos
- API: `http://localhost:8082/api/productos`
- Swagger: `http://localhost:8082/swagger-ui.html`

---

## ✨ Arquitectura Hexagonal

Ambos microservicios siguen la misma estructura:

```
src/main/java/{nombre}/
├── Application.java
├── domain/
│   ├── model/          # Modelos de dominio
│   ├── repository/     # Puertos (interfaces)
│   └── service/        # Lógica de negocio
└── infrastructure/
    ├── config/         # Configuraciones
    ├── persistence/    # Adaptador de BD
    │   ├── entity/
    │   ├── JpaRepository.java
    │   └── RepositoryImpl.java
    └── rest/           # Adaptador REST
        └── Controller.java
```
