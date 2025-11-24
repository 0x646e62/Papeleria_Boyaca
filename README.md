# 🚀 Rama Deploy - Papelería Boyacá

Esta rama contiene la configuración de deployment y orquestación de todos los microservicios.

## 📋 Contenido

- `docker-compose.yml` - Orquestación de los 8 microservicios
- `build-images-worktree.sh` - Script para construir todas las imágenes
- `test-endpoints.ps1` - Script para probar todos los endpoints
- `.env` - Variables de entorno para Docker

## 🔨 Construir Imágenes

```bash
# Construir todas las imágenes desde cero
./build-images-worktree.sh

# En Windows (PowerShell)
.\build-images-worktree.ps1
```

## 🐳 Levantar Servicios

```bash
# Levantar todos los servicios
docker-compose up -d

# Ver estado
docker-compose ps

# Ver logs
docker-compose logs -f [servicio]
```


## 🧪 Probar Endpoints

```bash
# Windows (PowerShell)
.\test-endpoints.ps1
# Linux
./test-endpoints.sh
```

## 📦 Servicios

- **api-gateway** (8080) - Gateway principal
- **autenticacion** (8085) - Autenticación y JWT
- **usuarios** (8086) - Gestión de usuarios
- **roles** (8087) - Gestión de roles
- **categorias** (8081) - Categorías de productos
- **productos** (8082) - Productos
- **pedidos** (8083) - Pedidos
- **direccionesenvio** (8084) - Direcciones de envío

## 🔗 Ramas Relacionadas

- `FrontEnd` - Código del frontend React
- `QA-*` - Código de cada microservicio
- `main` - Rama principal

## ⚠️ Requisitos

- Docker Desktop instalado y corriendo
- Git configurado
- Conexión a Supabase (variables en .env)

## 📝 Notas

- Los servicios se construyen desde sus ramas `QA-*` usando git worktree
- Pool de conexiones: max=2, min=1 por servicio
- Total ~16 conexiones a PostgreSQL.
