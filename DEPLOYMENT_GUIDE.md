# 🚀 Guía de Despliegue - Papelería Boyacá

## 📋 Requisitos Previos

- Docker 20.10+
- Docker Compose 2.0+
- Git
- Acceso a las variables de entorno (.env)

## 🔧 Variables de Entorno

Crear archivo `.env` en la raíz del proyecto con:

```env
# Base de datos
DATABASE_URL=jdbc:postgresql://tu-servidor:5432/papeleria_db
DATABASE_USERNAME=tu_usuario
DATABASE_PASSWORD=tu_password

# Supabase
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_JWT_SECRET=tu_jwt_secret

# JWT
JWT_SECRET=tu_secret_para_jwt_muy_seguro

# Token interno
INTERNAL_TOKEN=token_interno_seguro
```

## 🏗️ Construcción de Imágenes

### Construir todas las imágenes

```bash
docker build --no-cache -t papeleria-boyaca/api-gateway:latest .worktrees/apigateway/api-gateway
docker build --no-cache -t papeleria-boyaca/autenticacion:latest .worktrees/autenticacion/autenticacion
docker build --no-cache -t papeleria-boyaca/usuarios:latest .worktrees/usuarios
docker build --no-cache -t papeleria-boyaca/roles:latest .worktrees/roles
docker build --no-cache -t papeleria-boyaca/categorias:latest .worktrees/categorias/Categorias
docker build --no-cache -t papeleria-boyaca/productos:latest .worktrees/productos-fix/productos
docker build --no-cache -t papeleria-boyaca/pedidos:latest .worktrees/pedidos/pedidos
docker build --no-cache -t papeleria-boyaca/direccionesenvio:latest .worktrees/direcciones/direccionesenvio
```

### Construir una imagen específica

```bash
# API Gateway
docker build --no-cache -t papeleria-boyaca/api-gateway:latest .worktrees/apigateway/api-gateway

# Roles
docker build --no-cache -t papeleria-boyaca/roles:latest .worktrees/roles

# Productos
docker build --no-cache -t papeleria-boyaca/productos:latest .worktrees/productos-fix/productos
```

## 🐳 Gestión de Contenedores

### Iniciar servicios

```bash
# Iniciar todos
docker-compose up -d

# Ver logs
docker-compose logs -f

# Ver logs de un servicio
docker-compose logs -f roles
```

### Detener servicios

```bash
# Detener todos
docker-compose down

# Detener sin eliminar
docker-compose stop

# Reiniciar todos
docker-compose restart
```

### Verificar estado

```bash
# Ver estado
docker-compose ps

# Ver solo healthy
docker-compose ps | grep healthy
```

## 🔄 Actualizar un Servicio

```bash
# 1. Detener
docker-compose stop roles

# 2. Reconstruir
docker build --no-cache -t papeleria-boyaca/roles:latest .worktrees/roles

# 3. Iniciar
docker-compose up -d roles

# 4. Ver logs
docker-compose logs -f roles
```

## 🧹 Limpieza

```bash
# Limpiar imágenes no usadas
docker image prune -a -f

# Limpiar contenedores
docker container prune -f

# Limpieza completa
docker system prune -a --volumes
```

## 📊 Monitoreo

```bash
# Ver stats
docker stats

# Health checks
docker-compose ps
```

## 🚀 Despliegue Completo

```bash
# 1. Clonar
git clone [repo-url]
cd Papeleria_Boyaca

# 2. Configurar .env
cp .env.example .env
nano .env

# 3. Construir imágenes (ver sección arriba)

# 4. Iniciar
docker-compose up -d

# 5. Verificar
sleep 60
docker-compose ps
```

## 📝 Puertos

- API Gateway: 8080
- Autenticación: 8085
- Otros: solo internos

## 🔧 Troubleshooting

```bash
# Ver logs detallados
docker-compose logs --tail=100 [servicio]

# Inspeccionar
docker inspect papeleria-[servicio]

# Ejecutar comando
docker exec -it papeleria-[servicio] /bin/sh
```
