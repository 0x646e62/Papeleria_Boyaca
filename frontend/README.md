# Papelería Boyacá - Frontend

Frontend básico de prueba construido con React + TypeScript + Vite.

## 🚧 Nota Importante

Este es un frontend de prueba para validar la integración con Docker. 
**Debe ser reemplazado con los mockups de diseño reales.**

## 🛠️ Tecnologías

- React 18
- TypeScript
- Vite
- Nginx (producción)

## 📦 Desarrollo Local

```bash
# Instalar dependencias
npm install

# Modo desarrollo (hot reload)
npm run dev

# Construir para producción
npm run build

# Preview de producción
npm run preview
```

## 🐳 Docker

### Build
```bash
docker build -t papeleria-boyaca/frontend:latest .
```

### Run
```bash
docker run -p 3000:80 papeleria-boyaca/frontend:latest
```

## 🌐 Integración con API Gateway

El frontend se comunica con todos los microservicios a través del API Gateway (puerto 8080).

Nginx está configurado para hacer proxy de las peticiones:
- `/api/*` → API Gateway
- `/gateway/*` → API Gateway

## 📝 Estructura

```
frontend/
├── src/
│   ├── App.tsx          # Componente principal
│   ├── App.css          # Estilos
│   ├── main.tsx         # Entry point
│   └── index.css        # Estilos globales
├── public/              # Assets estáticos
├── Dockerfile           # Multi-stage build
├── nginx.conf           # Configuración Nginx
└── package.json         # Dependencias
```

## 🚀 Próximos Pasos

1. Reemplazar con diseño real basado en mockups
2. Implementar rutas (React Router)
3. Manejo de estado (Context API o Redux)
4. Integración completa con API Gateway
5. Autenticación y autorización
6. Formularios y validaciones
