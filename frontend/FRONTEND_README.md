# 🎨 Frontend - Papelería Boyacá

Panel de monitoreo y prueba de APIs para el sistema de microservicios.

## 📁 Estructura del Proyecto

```
frontend/
├── src/
│   ├── components/       # Componentes reutilizables (vacío por ahora)
│   ├── contexts/         # React Contexts
│   │   └── AuthContext.tsx    # Contexto de autenticación JWT
│   ├── hooks/            # Custom React Hooks (vacío por ahora)
│   ├── pages/            # Páginas de la aplicación
│   │   └── ApiMonitorPage.tsx # Página principal de monitoreo
│   ├── services/         # Servicios de conexión con APIs
│   │   ├── apiClient.ts       # Cliente HTTP con interceptors JWT
│   │   ├── authService.ts     # Servicio de autenticación
│   │   └── index.ts           # Servicios de monitoreo y CRUD
│   ├── styles/           # Estilos CSS
│   │   └── ApiMonitor.css     # Estilos del monitor de APIs
│   ├── types/            # TypeScript types e interfaces
│   │   └── index.ts           # Definiciones de tipos compartidos
│   ├── utils/            # Utilidades y helpers
│   │   ├── constants.ts       # Constantes globales y configuración
│   │   ├── helpers.ts         # Funciones de utilidad
│   │   └── index.ts           # Exports centralizados
│   ├── App.tsx           # Componente raíz
│   ├── main.tsx          # Punto de entrada
│   └── vite-env.d.ts     # Definiciones de tipos para Vite
├── .env.example          # Ejemplo de variables de entorno
├── Dockerfile            # Multi-stage build con Node + Nginx
├── package.json          # Dependencias del proyecto
└── vite.config.ts        # Configuración de Vite

```

## 🚀 Características

### ✅ Implementado

- ✨ **Autenticación JWT**: Login con Supabase Auth
- 📊 **Monitoreo de Servicios**: Estado en tiempo real de los 8 microservicios
- 🧪 **Probador de APIs**: Interfaz para ejecutar requests a cualquier endpoint
- ⏱️ **Métricas de Rendimiento**: Medición de tiempos de respuesta
- 🎨 **UI Profesional**: Diseño moderno con tema oscuro
- 🔄 **Auto-refresh**: Actualización automática cada 30 segundos
- 📦 **Gestión de Estado**: React Context API para autenticación
- 🛡️ **TypeScript**: Tipado fuerte en toda la aplicación

### 📋 Funcionalidades del Monitor

1. **Panel de Servicios**
   - Estado de health de cada microservicio
   - Tiempo de respuesta en ms
   - Indicador visual de rendimiento
   - Auto-actualización cada 30s

2. **Probador de Endpoints**
   - Soporte para GET, POST, PUT, DELETE
   - Tests rápidos predefinidos
   - Visualización de respuestas JSON
   - Medición de latencia

3. **Visualización de Datos**
   - Carga de categorías y productos
   - Preview de datos en formato JSON
   - Contador de registros

## 🛠️ Tecnologías

| Componente | Tecnología |
|------------|------------|
| **Framework** | React 18.3 + TypeScript |
| **Build Tool** | Vite 5.4 |
| **HTTP Client** | Axios 1.7 |
| **Servidor** | Nginx (producción) |
| **Contenedor** | Docker multi-stage |

## ⚙️ Variables de Entorno

Crear archivo `.env` basado en `.env.example`:

```env
VITE_API_GATEWAY_URL=http://localhost:8080
VITE_DEV_MODE=true
```

## 🏃 Ejecutar en Desarrollo

```bash
# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev

# Acceder en
http://localhost:5173
```

## 🐳 Build con Docker

```bash
# Construir imagen
docker build -t papeleria-boyaca/frontend:latest .

# Ejecutar contenedor
docker run -p 3000:80 papeleria-boyaca/frontend:latest

# Acceder en
http://localhost:3000
```

## 📦 Build de Producción

```bash
# Compilar TypeScript y generar bundle
npm run build

# Los archivos estáticos se generan en /dist
# Servir con cualquier servidor web (nginx, apache, etc.)
npm run preview  # Preview local
```

## 🎯 Arquitectura

### Services Layer

**`apiClient.ts`** - Cliente HTTP base
- Configuración de Axios con baseURL
- Interceptor para añadir JWT automáticamente
- Interceptor para manejar errores 401
- Métodos helper: get, post, put, delete

**`authService.ts`** - Gestión de autenticación
- Login y registro
- Almacenamiento de tokens en localStorage
- Verificación de sesión activa

**`monitorService`** - Health checks
- Verificación de estado de microservicios
- Medición de tiempos de respuesta

### Types Layer

Interfaces compartidas para:
- Entities (Categoria, Producto, Pedido, etc.)
- API Requests/Responses
- Auth & User
- Service Status

### Utils Layer

**`constants.ts`** - Configuraciones
- URLs de microservicios
- Endpoints de la API
- Configuración de autenticación

**`helpers.ts`** - Funciones de utilidad
- Formateo de fechas y moneda
- Validaciones
- Decodificación de JWT
- Helpers de UI

## 🔐 Autenticación

El sistema usa JWT tokens de Supabase:

1. Usuario hace login con email/password
2. Se obtiene `access_token` de Supabase Auth
3. Token se guarda en localStorage
4. Cada request HTTP incluye header: `Authorization: Bearer {token}`
5. Si el token expira (401), se cierra sesión automáticamente

## 📊 Endpoints Monitoreados

| Servicio | Puerto | Health Endpoint |
|----------|--------|-----------------|
| API Gateway | 8080 | - |
| Categorías | 8081 | /actuator/health |
| Productos | 8082 | /actuator/health |
| Pedidos | 8083 | /actuator/health |
| Direcciones | 8084 | /actuator/health |
| Autenticación | 8085 | /actuator/health |
| Usuarios | 8086 | /actuator/health |
| Roles | 8087 | /actuator/health |

## 🎨 Personalización

Para que tu compañera pueda continuar:

1. **Añadir páginas**: Crear nuevos archivos en `src/pages/`
2. **Componentes reutilizables**: Crear en `src/components/`
3. **Nuevos servicios**: Extender `src/services/`
4. **Tipos adicionales**: Añadir en `src/types/`
5. **Estilos**: Modificar `src/styles/` o usar CSS Modules

## 🔄 Integración con Backend

Todos los requests pasan por el API Gateway (`http://localhost:8080`):

```typescript
// Ejemplo: Obtener categorías
GET http://localhost:8080/categorias

// Con autenticación (automática)
Headers: {
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
}
```

## 🐛 Troubleshooting

**Error CORS**: Verificar que el API Gateway tenga CORS habilitado

**401 Unauthorized**: Token expirado, hacer login nuevamente

**Network Error**: Verificar que el API Gateway esté corriendo en puerto 8080

**Type Errors**: Ejecutar `npm run build` para verificar tipos

## 📝 Notas

- Esta es una aplicación de **monitoreo y pruebas**
- No incluye páginas de dashboard/CRUD completas (tu compañera las creará)
- La estructura está lista para escalar con más páginas y componentes
- Todos los servicios están configurados y probados

---

**Desarrollado para**: Papelería Boyacá  
**Versión**: 1.0.0  
**Framework**: React + TypeScript + Vite
