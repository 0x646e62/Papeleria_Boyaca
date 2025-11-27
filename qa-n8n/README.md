# QA-N8N Microservice

Microservicio independiente en FastAPI para notificar pedidos a n8n Cloud, que los procesa y envía a WhatsApp Business.

## Características

- ✅ **Arquitectura Hexagonal**: Separación clara entre dominio, aplicación e infraestructura
- ✅ **FastAPI**: Framework moderno con async/await
- ✅ **Validación con Pydantic**: Validación automática de datos
- ✅ **Cliente HTTP Asíncrono**: Uso de httpx para llamadas no bloqueantes
- ✅ **Variables de Entorno**: Configuración flexible mediante env vars
- ✅ **Manejo de Errores**: Respuestas claras ante fallos
- ✅ **Docker Ready**: Dockerfile optimizado con healthcheck
- ✅ **Documentación Automática**: Swagger UI y ReDoc integrados

## Arquitectura

```
qa-n8n/
├── app/
│   ├── domain/              # Capa de Dominio (lógica de negocio)
│   │   ├── models.py        # Modelos Pydantic
│   │   └── ports.py         # Interfaces/Contratos
│   ├── application/         # Capa de Aplicación (casos de uso)
│   │   └── services.py      # Servicios de aplicación
│   └── infrastructure/      # Capa de Infraestructura
│       ├── adapters/        # Implementaciones concretas
│       │   └── n8n_adapter.py
│       └── api/             # API REST
│           ├── routes.py    # Endpoints
│           └── dependencies.py
├── requirements.txt
├── Dockerfile
├── .env.example
└── README.md
```

## Instalación y Ejecución

### Opción 1: Ejecución Local

1. **Clonar el repositorio y navegar al directorio**

```bash
cd qa-n8n
```

2. **Crear entorno virtual**

```bash
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

3. **Instalar dependencias**

```bash
pip install -r requirements.txt
```

4. **Configurar variables de entorno**

Copiar `.env.example` a `.env` y configurar:

```bash
cp .env.example .env
```

Editar `.env`:

```env
N8N_WEBHOOK_URL=https://your-n8n-instance.app.n8n.cloud/webhook/your-webhook-id
PORT=8088
```

5. **Ejecutar la aplicación**

```bash
# Desarrollo (con auto-reload)
uvicorn app.main:app --reload --port 8088

# Producción
uvicorn app.main:app --host 0.0.0.0 --port 8088
```

6. **Acceder a la documentación**

- Swagger UI: http://localhost:8088/docs
- ReDoc: http://localhost:8088/redoc

### Opción 2: Docker

1. **Construir la imagen**

```bash
docker build -t qa-n8n:latest .
```

2. **Ejecutar el contenedor**

```bash
docker run -d \
  --name qa-n8n \
  -p 8088:8088 \
  -e N8N_WEBHOOK_URL="https://your-n8n-instance.app.n8n.cloud/webhook/your-webhook-id" \
  qa-n8n:latest
```

3. **Ver logs**

```bash
docker logs -f qa-n8n
```

### Opción 3: Docker Compose (Integrado con el proyecto completo)

El servicio está configurado en el `docker-compose.yml` del proyecto principal.

```bash
docker-compose up -d qa-n8n
```

## Uso de la API

### Endpoint: POST /api/n8n/notificar

Envía los datos de un pedido a n8n.

**Request:**

```json
{
  "idPedido": 1,
  "idUsuario": 5,
  "usuarioNombre": "Juan Pérez",
  "usuarioTelefono": "573001234567",
  "total": 45000,
  "estado": "PENDIENTE",
  "detalles": [
    {
      "producto": "Arroz",
      "cantidad": 2,
      "precioUnitario": 15000
    },
    {
      "producto": "Azúcar",
      "cantidad": 3,
      "precioUnitario": 5000
    }
  ]
}
```

**Response exitosa (200):**

```json
{
  "status": "ok",
  "mensaje": "Enviado a n8n correctamente"
}
```

**Response error (500):**

```json
{
  "detail": "Error al enviar notificación: El webhook de n8n respondió con código 404"
}
```

### Endpoint: GET /api/n8n/health

Verifica el estado del servicio.

**Response:**

```json
{
  "status": "healthy",
  "service": "qa-n8n",
  "webhook_configured": true
}
```

## Validaciones

El microservicio valida automáticamente:

- ✅ `idPedido` > 0
- ✅ `idUsuario` > 0
- ✅ `usuarioNombre` no vacío
- ✅ `usuarioTelefono` formato válido (10-15 dígitos)
- ✅ `total` > 0
- ✅ `estado` debe ser uno de: PENDIENTE, PROCESANDO, ENVIADO, ENTREGADO, CANCELADO
- ✅ `detalles` debe tener al menos 1 item
- ✅ Cada detalle debe tener producto, cantidad > 0 y precio > 0

## Manejo de Errores

| Situación | Código HTTP | Respuesta |
|-----------|-------------|-----------|
| Variable N8N_WEBHOOK_URL no configurada | 500 | Error de configuración |
| Webhook responde con código != 200/201 | 500 | Error HTTP con código específico |
| Error de conexión a n8n | 500 | Error de conexión |
| Datos inválidos | 422 | Detalles de validación Pydantic |

## Integración con otros Microservicios

### Desde el Microservicio de Pedidos

Cuando se crea un pedido exitosamente, el servicio de Pedidos debe llamar a este endpoint:

```python
import httpx

async def notificar_pedido_creado(pedido_data):
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "http://qa-n8n:8088/api/n8n/notificar",
            json={
                "idPedido": pedido_data["idPedido"],
                "idUsuario": pedido_data["idUsuario"],
                "usuarioNombre": pedido_data["usuarioNombre"],
                "usuarioTelefono": pedido_data["usuarioTelefono"],
                "total": pedido_data["total"],
                "estado": pedido_data["estado"],
                "detalles": pedido_data["detalles"]
            }
        )
        return response.json()
```

## Variables de Entorno

| Variable | Requerida | Default | Descripción |
|----------|-----------|---------|-------------|
| `N8N_WEBHOOK_URL` | ✅ Sí | - | URL del webhook de n8n Cloud |
| `PORT` | ❌ No | 8088 | Puerto del servicio |

## Testing

Probar manualmente con curl:

```bash
curl -X POST "http://localhost:8088/api/n8n/notificar" \
  -H "Content-Type: application/json" \
  -d '{
    "idPedido": 1,
    "idUsuario": 5,
    "usuarioNombre": "Juan Pérez",
    "usuarioTelefono": "573001234567",
    "total": 45000,
    "estado": "PENDIENTE",
    "detalles": [
      {
        "producto": "Arroz",
        "cantidad": 2,
        "precioUnitario": 15000
      }
    ]
  }'
```

## Troubleshooting

### El servicio inicia pero falla al enviar

**Problema**: "Variable de entorno N8N_WEBHOOK_URL no configurada"

**Solución**: Asegúrate de configurar la variable de entorno antes de iniciar.

### El webhook responde con 404

**Problema**: "El webhook de n8n respondió con código 404"

**Solución**: Verifica que la URL del webhook de n8n esté correcta y activa.

### Error de validación

**Problema**: "422 Unprocessable Entity"

**Solución**: Revisa que los datos enviados cumplan con las validaciones (ver sección Validaciones).

## Próximos Pasos

Para completar el flujo de notificación, consulta la **Guía de Configuración N8N** en el directorio `docs/`.

## Licencia

Este proyecto es parte del sistema de Papelería Boyacá.
