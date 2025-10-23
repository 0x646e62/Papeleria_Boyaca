# 🔐 Guía de Variables de Entorno

## 📋 Configuración Inicial

### 1. Copia el archivo de ejemplo

```bash
cp .env.example .env
```

### 2. Edita el archivo `.env` con tus credenciales

Abre `.env` y actualiza los valores:

```env
# Configuración de Base de Datos Supabase
DB_HOST=aws-1-us-east-2.pooler.supabase.com
DB_PORT=5432
DB_NAME=postgres
DB_USERNAME=postgres.ueyirclluaselmffkwut
DB_PASSWORD=TU_PASSWORD_REAL_AQUI

# Configuración del Servidor
SERVER_PORT=8081

# Configuración de JPA/Hibernate
JPA_DDL_AUTO=none
JPA_SHOW_SQL=true
```

## 🔒 Seguridad

- ✅ El archivo `.env` está en `.gitignore` (NO se sube a Git)
- ✅ El archivo `.env.example` SÍ se sube a Git (sin credenciales sensibles)
- ✅ Nunca compartas tu archivo `.env` real

## 📦 Variables Disponibles

| Variable | Descripción | Valor por Defecto |
|----------|-------------|-------------------|
| `DB_HOST` | Host de la base de datos | aws-1-us-east-2.pooler.supabase.com |
| `DB_PORT` | Puerto de PostgreSQL | 5432 |
| `DB_NAME` | Nombre de la base de datos | postgres |
| `DB_USERNAME` | Usuario de la base de datos | (requerido) |
| `DB_PASSWORD` | Contraseña de la base de datos | (requerido) |
| `SERVER_PORT` | Puerto del servidor Spring Boot | 8081 |
| `JPA_DDL_AUTO` | Hibernate DDL mode | none |
| `JPA_SHOW_SQL` | Mostrar SQL en consola | true |

## 🚀 Ejecución

### Opción 1: Desde IntelliJ IDEA

IntelliJ cargará automáticamente el archivo `.env` gracias a la dependencia `spring-dotenv`.

1. Abre el proyecto
2. Ejecuta `CategoriasApplication`
3. Las variables se cargarán automáticamente

### Opción 2: Desde Terminal

```bash
# Las variables se cargan automáticamente del archivo .env
./mvnw spring-boot:run
```

### Opción 3: Variables de Sistema (Producción)

En producción, puedes usar variables de entorno del sistema en lugar del archivo `.env`:

```bash
export DB_USERNAME=postgres.ueyirclluaselmffkwut
export DB_PASSWORD=tu_password_real
./mvnw spring-boot:run
```

## 🔄 Cambiar entre Ambientes

### Desarrollo Local
```env
JPA_DDL_AUTO=none
JPA_SHOW_SQL=true
SERVER_PORT=8081
```

### Producción
```env
JPA_DDL_AUTO=validate
JPA_SHOW_SQL=false
SERVER_PORT=8080
```

## ❌ Errores Comunes

### Error: "DB_USERNAME no está definido"

**Solución**: Asegúrate de tener el archivo `.env` en la raíz del proyecto con todas las variables configuradas.

### Error: "No se puede conectar a la base de datos"

**Solución**: Verifica que:
1. Las credenciales en `.env` sean correctas
2. El host de Supabase sea accesible
3. La contraseña no tenga caracteres especiales sin escapar

## 📝 Ejemplo Completo

```env
# .env (NO SUBIR A GIT)
DB_HOST=aws-1-us-east-2.pooler.supabase.com
DB_PORT=5432
DB_NAME=postgres
DB_USERNAME=postgres.ueyirclluaselmffkwut
DB_PASSWORD=AtlantisUsta@123
SERVER_PORT=8081
JPA_DDL_AUTO=none
JPA_SHOW_SQL=true
```

---

**⚠️ Importante**: Nunca subas tu archivo `.env` real a Git. Solo sube `.env.example` con valores de ejemplo.

