# 🐳 Docker Deployment - Papelería Boyacá

## 📋 Arquitectura de Microservicios

Este proyecto consta de **7 microservicios** independientes más un **API Gateway**:

| Servicio | Puerto | Descripción |
|----------|--------|-------------|
| API Gateway | 8080 | Punto de entrada único con Circuit Breaker |
| Categorias | 8081 | Gestión de categorías de productos |
| Productos | 8082 | Catálogo de productos |
| Pedidos | 8083 | Gestión de pedidos |
| DireccionesEnvio | 8084 | Direcciones de envío |
| Autenticacion | 8085 | Autenticación y JWT |
| Usuarios | 8086 | Gestión de usuarios |
| Roles | 8087 | Gestión de roles y permisos |

## 🚀 Guía de Despliegue

### Prerequisitos

- Docker Desktop instalado
- Git
- PowerShell (Windows) o Bash (Linux/Mac)

### Paso 1: Construir las imágenes Docker

Cada microservicio tiene su código en una rama diferente. Debes:

1. **Ir a cada rama y agregar el Dockerfile** usando el template en `DOCKERFILE-TEMPLATE.md`
2. **Ejecutar el script de build** para construir todas las imágenes:

```powershell
# Windows PowerShell
.\build-images.ps1
```

```bash
# Linux/Mac
chmod +x build-images.sh
./build-images.sh
```

O construir manualmente cada imagen:

```bash
# Ejemplo para Categorias
git checkout QA-Categorias
docker build -t papeleria-boyaca/categorias:latest -f Categorias/Dockerfile Categorias/

# Repetir para cada microservicio...
```

### Paso 2: Configurar variables de entorno

1. Copiar el archivo de ejemplo:
```bash
cp .env.example .env
```

2. Editar `.env` con tus credenciales de Supabase:
```env
DATABASE_URL=jdbc:postgresql://tu-host.supabase.com:5432/postgres?sslmode=require
DATABASE_USERNAME=postgres.xxxxx
DATABASE_PASSWORD=tu_password_real
```

### Paso 3: Levantar los servicios

```bash
# Levantar todos los servicios
docker-compose up -d

# Ver los logs
docker-compose logs -f

# Ver estado de los servicios
docker-compose ps
```

### Paso 4: Verificar el despliegue

1. **Health Check del Gateway:**
```bash
curl http://localhost:8080/gateway/health
```

2. **Info del Gateway:**
```bash
curl http://localhost:8080/gateway/info
```

3. **Probar un microservicio a través del Gateway:**
```bash
# Listar categorías
curl http://localhost:8080/api/categorias

# Listar productos
curl http://localhost:8080/api/productos
```

## 🔧 Comandos Útiles

```bash
# Detener todos los servicios
docker-compose down

# Detener y eliminar volúmenes
docker-compose down -v

# Reconstruir una imagen específica
docker-compose build categorias

# Reiniciar un servicio específico
docker-compose restart productos

# Ver logs de un servicio específico
docker-compose logs -f api-gateway

# Entrar al contenedor
docker exec -it papeleria-categorias sh
```

## 🌐 Red de Comunicación

Todos los servicios están conectados a la red `papeleria-network`. Dentro de esta red:

- Los servicios se comunican usando sus nombres de contenedor
- El API Gateway enruta todas las peticiones
- Cada servicio tiene su propio healthcheck

## 📊 Monitoreo

Cada microservicio expone:
- `/actuator/health` - Estado del servicio
- `/actuator/info` - Información del servicio

El API Gateway centraliza:
- `/gateway/health` - Estado del gateway
- `/gateway/info` - Rutas configuradas

## 🔒 Seguridad

- Variables sensibles en `.env` (no versionado)
- Comunicación interna a través de red Docker privada
- Solo el API Gateway expone puerto público (8080)
- Circuit Breaker para tolerancia a fallos

## 🐛 Troubleshooting

### Las imágenes no se construyen
```bash
# Verificar que estás en la rama correcta
git branch

# Limpiar cache de Docker
docker system prune -a
```

### Los servicios no se conectan entre sí
```bash
# Verificar la red
docker network ls
docker network inspect papeleria-network

# Verificar que todos los servicios están en la misma red
docker-compose ps
```

### Error de conexión a la base de datos
```bash
# Verificar variables de entorno
docker-compose config

# Ver logs del servicio
docker-compose logs -f categorias
```

## 📁 Estructura del Proyecto

```
Papeleria_Boyaca/
├── api-gateway/               # Rama: QA-ApiGateway
│   └── Dockerfile
├── Categorias/                # Rama: QA-Categorias
│   └── Dockerfile
├── productos/                 # Rama: QA-Productos
│   └── Dockerfile
├── pedidos/                   # Rama: QA-Pedidos
│   └── Dockerfile
├── direccionesenvio/          # Rama: QA-DireccionesEnvio
│   └── Dockerfile
├── src/ (Autenticacion)       # Rama: QA-Autenticacion
│   └── Dockerfile
├── src/ (Usuarios)            # Rama: QA-Usuarios
│   └── Dockerfile
├── src/ (Roles)               # Rama: QA-Roles
│   └── Dockerfile
├── docker-compose.yml         # Orquestación de servicios
├── .env.example              # Template de variables
├── build-images.ps1          # Script de construcción
└── DOCKER-DEPLOYMENT.md      # Este archivo
```

## 🎯 Próximos Pasos

1. ✅ Construir imágenes Docker de todos los microservicios
2. ✅ Configurar docker-compose.yml
3. ⬜ Agregar Dockerfiles a cada rama
4. ⬜ Probar despliegue completo
5. ⬜ Configurar CI/CD para builds automáticos
6. ⬜ Agregar monitoring con Prometheus/Grafana

---

**Autor:** Equipo Papelería Boyacá  
**Última actualización:** Noviembre 2025
