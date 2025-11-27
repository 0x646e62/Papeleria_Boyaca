# Guía de Configuración N8N Cloud - WhatsApp Business

Esta guía te ayudará a configurar el flujo completo desde que el microservicio qa-n8n envía datos de un pedido hasta que el operador puede actualizar su estado desde WhatsApp Business.

## Índice

1. [Diagrama del Flujo](#diagrama-del-flujo)
2. [Requisitos Previos](#requisitos-previos)
3. [Paso 1: Configurar Cuenta en N8N Cloud](#paso-1-configurar-cuenta-en-n8n-cloud)
4. [Paso 2: Crear el Workflow en N8N](#paso-2-crear-el-workflow-en-n8n)
5. [Paso 3: Configurar WhatsApp Business API](#paso-3-configurar-whatsapp-business-api)
6. [Paso 4: Conectar Microservicio con N8N](#paso-4-conectar-microservicio-con-n8n)
7. [Paso 5: Implementar Actualización de Estado](#paso-5-implementar-actualización-de-estado)
8. [Paso 6: Pruebas](#paso-6-pruebas)
9. [Solución de Problemas](#solución-de-problemas)

---

## Diagrama del Flujo

```
┌─────────────────┐
│ Servicio de     │
│ Pedidos (Java)  │
└────────┬────────┘
         │ 1. POST /api/n8n/notificar
         │    (datos completos del pedido)
         ▼
┌─────────────────┐
│ QA-N8N          │
│ (FastAPI)       │
└────────┬────────┘
         │ 2. POST webhook
         │    (JSON del pedido)
         ▼
┌─────────────────┐
│ N8N Cloud       │
│ Workflow        │
└────────┬────────┘
         │ 3. Formatear mensaje
         │    y enviar
         ▼
┌─────────────────┐
│ WhatsApp        │
│ Business API    │
└────────┬────────┘
         │ 4. Mensaje al operador
         ▼
┌─────────────────┐
│ Operador de     │
│ WhatsApp        │
└────────┬────────┘
         │ 5. Responde con comando
         │    Ejemplo: "ESTADO 123 PROCESANDO"
         ▼
┌─────────────────┐
│ N8N Cloud       │
│ (Webhook In)    │
└────────┬────────┘
         │ 6. Parse comando
         │    PATCH /api/pedidos/{id}/estado
         ▼
┌─────────────────┐
│ Servicio de     │
│ Pedidos         │
│ (Actualiza BD)  │
└─────────────────┘
```

---

## Requisitos Previos

### 1. Cuenta en N8N Cloud
- Crear cuenta gratuita en [n8n.cloud](https://n8n.cloud)
- Plan gratuito permite 5,000 ejecuciones/mes

### 2. WhatsApp Business API
Opciones disponibles:

**Opción A: Twilio (Recomendado para desarrollo)**
- Cuenta en [Twilio](https://www.twilio.com)
- WhatsApp Sandbox para pruebas (gratuito)
- Número de WhatsApp Business verificado (producción)

**Opción B: Meta/Facebook Business**
- Cuenta de Facebook Business
- WhatsApp Business API directa
- Más complejo de configurar pero sin costo adicional

**Opción C: Servicios de terceros**
- Wassenger
- 360Dialog
- MessageBird

### 3. Acceso al Servicio de Pedidos
- Endpoint del API Gateway: `http://api-gateway:8080`
- Permisos para actualizar pedidos (ADMIN)

---

## Paso 1: Configurar Cuenta en N8N Cloud

### 1.1 Crear Cuenta

1. Ir a https://n8n.cloud
2. Click en "Sign up"
3. Completar el registro
4. Verificar email

### 1.2 Crear Espacio de Trabajo

1. Después de iniciar sesión, crear un workspace
2. Nombrar: "Papeleria-Boyaca-Notificaciones"

---

## Paso 2: Crear el Workflow en N8N

### 2.1 Crear Nuevo Workflow

1. En el dashboard de n8n, click en "New Workflow"
2. Nombrar: "Notificacion-Pedidos-WhatsApp"

### 2.2 Configurar Nodo Webhook (Entrada)

1. Click en "+" para agregar nodo
2. Buscar "Webhook"
3. Configurar:
   - **HTTP Method**: POST
   - **Path**: `/notificar-pedido`
   - **Authentication**: None (ya viene autenticado desde tu red interna)
   - **Response Mode**: "Immediately"
   - **Response Code**: 200

4. **IMPORTANTE**: Copiar la URL del webhook que se genera. Será algo como:
   ```
   https://your-workspace.app.n8n.cloud/webhook/notificar-pedido
   ```

### 2.3 Configurar Nodo de Formateo de Mensaje

1. Agregar nodo "Code" o "Set"
2. Nombrar: "Formatear-Mensaje-WhatsApp"
3. En modo "Set", configurar:

```javascript
// Código JavaScript para formatear el mensaje
const pedido = $input.item.json;

// Formatear detalles de productos
const detallesProductos = pedido.detalles.map((detalle, index) =>
  `${index + 1}. ${detalle.producto} - Cant: ${detalle.cantidad} - $${detalle.precioUnitario.toLocaleString()}`
).join('\n');

// Crear mensaje formateado
const mensaje = `
🛒 *NUEVO PEDIDO #${pedido.idPedido}*

📋 *Información del Cliente:*
👤 Nombre: ${pedido.usuarioNombre}
📱 Teléfono: ${pedido.usuarioTelefono}
🆔 ID Usuario: ${pedido.idUsuario}

📦 *Productos:*
${detallesProductos}

💰 *Total:* $${pedido.total.toLocaleString()}
📊 *Estado:* ${pedido.estado}

---
Para cambiar el estado, responde:
ESTADO ${pedido.idPedido} [NUEVO_ESTADO]

Estados válidos:
• PROCESANDO
• ENVIADO
• ENTREGADO
• CANCELADO
`;

return {
  json: {
    mensaje: mensaje,
    telefono: pedido.usuarioTelefono,
    idPedido: pedido.idPedido,
    pedidoCompleto: pedido
  }
};
```

### 2.4 Configurar Nodo WhatsApp (Twilio)

#### Si usas Twilio:

1. Agregar nodo "Twilio"
2. Configurar credenciales:
   - Account SID: (de tu cuenta Twilio)
   - Auth Token: (de tu cuenta Twilio)

3. Configurar el nodo:
   - **Resource**: "Message"
   - **Operation**: "Send"
   - **From**: Tu número de WhatsApp Business de Twilio (formato: `whatsapp:+14155238886`)
   - **To**: `whatsapp:{{ $json.telefono }}` (usar expresión)
   - **Message**: `{{ $json.mensaje }}` (usar expresión)

#### Si usas Meta WhatsApp Business API:

1. Agregar nodo "HTTP Request"
2. Configurar:
   - **Method**: POST
   - **URL**: `https://graph.facebook.com/v18.0/YOUR_PHONE_NUMBER_ID/messages`
   - **Authentication**: Bearer Token
   - **Token**: Tu access token de WhatsApp Business
   - **Body**:
   ```json
   {
     "messaging_product": "whatsapp",
     "to": "{{ $json.telefono }}",
     "type": "text",
     "text": {
       "body": "{{ $json.mensaje }}"
     }
   }
   ```

### 2.5 Configurar Webhook para Respuestas (Opcional pero Recomendado)

Para recibir las respuestas del operador:

1. Crear un SEGUNDO workflow llamado "Recibir-Respuestas-WhatsApp"
2. Agregar nodo "Webhook"
3. Configurar para recibir POST
4. Path: `/whatsapp-respuesta`
5. En Twilio/Meta, configurar este webhook como "Webhook de mensajes entrantes"

### 2.6 Procesar Respuesta del Operador

1. Agregar nodo "Code" - "Parsear-Comando"
2. JavaScript para extraer comando:

```javascript
const mensaje = $input.item.json.Body || $input.item.json.text?.body || '';

// Ejemplo de mensaje: "ESTADO 123 PROCESANDO"
const regex = /ESTADO\s+(\d+)\s+(PENDIENTE|PROCESANDO|ENVIADO|ENTREGADO|CANCELADO)/i;
const match = mensaje.match(regex);

if (!match) {
  return {
    json: {
      error: true,
      mensaje: 'Formato de comando inválido. Usa: ESTADO [ID] [ESTADO]'
    }
  };
}

return {
  json: {
    idPedido: parseInt(match[1]),
    nuevoEstado: match[2].toUpperCase(),
    mensajeOriginal: mensaje
  }
};
```

### 2.7 Actualizar Estado en Servicio de Pedidos

1. Agregar nodo "HTTP Request" - "Actualizar-Pedido"
2. Configurar:
   - **Method**: PATCH
   - **URL**: `http://api-gateway:8080/api/pedidos/{{ $json.idPedido }}/estado?estado={{ $json.nuevoEstado }}`
   - **Authentication**: Header Auth
   - **Header Name**: `Authorization`
   - **Header Value**: `Bearer YOUR_ADMIN_TOKEN`

3. Agregar nodo "WhatsApp" para confirmar actualización:
   - Mensaje:
   ```
   ✅ Pedido #{{ $json.idPedido }} actualizado a {{ $json.nuevoEstado }}
   ```

### 2.8 Guardar y Activar Workflow

1. Click en "Save" (arriba derecha)
2. **Activar** el workflow (toggle en la esquina superior derecha)

---

## Paso 3: Configurar WhatsApp Business API

### Opción A: Twilio WhatsApp Sandbox (Para Desarrollo/Pruebas)

1. Ir a [Twilio Console](https://console.twilio.com)
2. Navegar a "Messaging" → "Try it out" → "Send a WhatsApp message"
3. Seguir instrucciones para unirse al Sandbox
4. Enviar el mensaje de activación desde tu WhatsApp al número de Twilio
5. Configurar webhook:
   - En Twilio Console → "Messaging" → "Settings" → "WhatsApp Sandbox Settings"
   - En "WHEN A MESSAGE COMES IN":
     - URL: `https://your-workspace.app.n8n.cloud/webhook/whatsapp-respuesta`
     - Method: POST

### Opción B: Meta WhatsApp Business API (Para Producción)

1. Ir a [Meta for Developers](https://developers.facebook.com)
2. Crear una App de tipo "Business"
3. Agregar producto "WhatsApp"
4. Configurar:
   - Verificar número de teléfono
   - Generar token de acceso permanente
   - Configurar webhook para mensajes entrantes
5. En "Webhook":
   - URL: `https://your-workspace.app.n8n.cloud/webhook/whatsapp-respuesta`
   - Verificar y suscribirse a "messages"

---

## Paso 4: Conectar Microservicio con N8N

### 4.1 Configurar Variable de Entorno

En tu archivo `.env` del proyecto:

```env
N8N_WEBHOOK_URL=https://your-workspace.app.n8n.cloud/webhook/notificar-pedido
```

### 4.2 Verificar Configuración en Docker Compose

El `docker-compose.yml` ya debe tener:

```yaml
qa-n8n:
  environment:
    - N8N_WEBHOOK_URL=${N8N_WEBHOOK_URL}
```

### 4.3 Reiniciar el Servicio

```bash
docker-compose up -d qa-n8n
```

---

## Paso 5: Implementar Actualización de Estado en Servicio de Pedidos

### 5.1 Agregar Llamada a qa-n8n cuando se crea un pedido

En tu servicio de Pedidos (Java), después de crear un pedido exitosamente:

```java
@Autowired
private RestTemplate restTemplate;

private void notificarPedidoCreado(Pedido pedido, Usuario usuario) {
    try {
        // Construir JSON con los datos completos
        Map<String, Object> notificacion = Map.of(
            "idPedido", pedido.getIdPedido(),
            "idUsuario", usuario.getIdUsuario(),
            "usuarioNombre", usuario.getNombre(),
            "usuarioTelefono", usuario.getTelefono(),
            "total", pedido.getTotal(),
            "estado", pedido.getEstado().toString(),
            "detalles", pedido.getDetalles().stream()
                .map(detalle -> Map.of(
                    "producto", detalle.getProducto().getNombre(),
                    "cantidad", detalle.getCantidad(),
                    "precioUnitario", detalle.getPrecioUnitario()
                ))
                .collect(Collectors.toList())
        );

        // Enviar a qa-n8n (vía API Gateway)
        String url = "http://api-gateway:8080/api/n8n/notificar";

        restTemplate.postForEntity(url, notificacion, String.class);

        log.info("Notificación enviada a n8n para pedido {}", pedido.getIdPedido());
    } catch (Exception e) {
        log.error("Error al enviar notificación a n8n: {}", e.getMessage());
        // No fallar la creación del pedido si falla la notificación
    }
}
```

### 5.2 Asegurar que el Endpoint de Actualización Existe

Verificar que el endpoint PATCH existe en tu servicio de Pedidos:

```java
@PatchMapping("/{id}/estado")
@PreAuthorize("hasRole('ADMIN')")
public ResponseEntity<Pedido> actualizarEstado(
    @PathVariable Integer id,
    @RequestParam String estado
) {
    // Validar estado
    EstadoPedido nuevoEstado = EstadoPedido.valueOf(estado);

    // Actualizar
    Pedido pedidoActualizado = pedidoService.actualizarEstado(id, nuevoEstado);

    return ResponseEntity.ok(pedidoActualizado);
}
```

---

## Paso 6: Pruebas

### 6.1 Probar Notificación Desde Microservicio

```bash
curl -X POST http://localhost:8088/api/n8n/notificar \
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

### 6.2 Verificar que Llega a N8N

1. En n8n, ir a "Executions" (lado izquierdo)
2. Deberías ver una nueva ejecución
3. Click para ver detalles y verificar que todos los nodos se ejecutaron correctamente

### 6.3 Verificar Mensaje en WhatsApp

El operador debería recibir un mensaje como:

```
🛒 NUEVO PEDIDO #1

📋 Información del Cliente:
👤 Nombre: Juan Pérez
📱 Teléfono: 573001234567
🆔 ID Usuario: 5

📦 Productos:
1. Arroz - Cant: 2 - $15,000

💰 Total: $45,000
📊 Estado: PENDIENTE

---
Para cambiar el estado, responde:
ESTADO 1 [NUEVO_ESTADO]

Estados válidos:
• PROCESANDO
• ENVIADO
• ENTREGADO
• CANCELADO
```

### 6.4 Probar Actualización de Estado

El operador responde en WhatsApp:
```
ESTADO 1 PROCESANDO
```

Deberías recibir confirmación:
```
✅ Pedido #1 actualizado a PROCESANDO
```

---

## Solución de Problemas

### Problema 1: El webhook de n8n no recibe datos

**Causa**: Variable de entorno mal configurada o servicio qa-n8n no iniciado

**Solución**:
```bash
# Verificar variable
docker-compose exec qa-n8n env | grep N8N_WEBHOOK_URL

# Ver logs
docker-compose logs qa-n8n

# Verificar health
curl http://localhost:8088/api/n8n/health
```

### Problema 2: Mensaje no llega a WhatsApp

**Causa**: Credenciales de Twilio/Meta incorrectas o número no verificado

**Solución**:
- Verificar credenciales en n8n
- En Twilio Sandbox, verificar que el número está unido al sandbox
- Ver logs de ejecución en n8n (Executions)

### Problema 3: No se actualiza el estado del pedido

**Causa**: Token de autenticación inválido o endpoint incorrecto

**Solución**:
- Verificar que el token ADMIN está configurado en n8n
- Verificar que el endpoint `/api/pedidos/{id}/estado` existe
- Ver logs del servicio de Pedidos

### Problema 4: Formato de comando no reconocido

**Causa**: El operador no está escribiendo el comando correctamente

**Solución**:
- Enviar mensaje de ayuda con formato correcto
- Agregar más regex patterns para ser más flexible:

```javascript
// Más flexible
const patterns = [
  /ESTADO\s+(\d+)\s+(PENDIENTE|PROCESANDO|ENVIADO|ENTREGADO|CANCELADO)/i,
  /actualizar\s+pedido\s+(\d+)\s+a\s+(PENDIENTE|PROCESANDO|ENVIADO|ENTREGADO|CANCELADO)/i,
  /pedido\s+(\d+):\s+(PENDIENTE|PROCESANDO|ENVIADO|ENTREGADO|CANCELADO)/i
];
```

---

## Diagrama de Arquitectura Completa

```
┌──────────────────────────────────────────────────────────────┐
│                     CLIENTE WEB/MÓVIL                         │
└───────────────────────┬──────────────────────────────────────┘
                        │
                        ▼
┌──────────────────────────────────────────────────────────────┐
│                    API GATEWAY (8080)                         │
│  - Enruta /api/pedidos → Servicio Pedidos                    │
│  - Enruta /api/n8n → QA-N8N                                   │
└───────────┬──────────────────────┬───────────────────────────┘
            │                      │
            ▼                      ▼
┌───────────────────┐   ┌──────────────────┐
│ Servicio Pedidos  │   │   QA-N8N (8088)  │
│   (Java/Spring)   │───│   (FastAPI)      │
│                   │   └─────────┬────────┘
│ 1. Crea pedido    │             │
│ 2. Llama qa-n8n   │             │ POST webhook
└───────────────────┘             │
                                  ▼
                        ┌─────────────────┐
                        │  N8N CLOUD      │
                        │                 │
                        │ Workflow 1:     │
                        │ - Recibe pedido │
                        │ - Formatea msg  │
                        │ - Envía WhatsApp│
                        │                 │
                        │ Workflow 2:     │
                        │ - Recibe comando│
                        │ - Actualiza BD  │
                        └────┬──────┬─────┘
                             │      │
                ┌────────────┘      └──────────────┐
                ▼                                  ▼
    ┌───────────────────┐              ┌──────────────────┐
    │ WhatsApp Business │              │ Servicio Pedidos │
    │ API (Twilio/Meta) │              │ PATCH /estado    │
    └─────────┬─────────┘              └──────────────────┘
              │
              ▼
    ┌──────────────────┐
    │ Operador WhatsApp│
    │ - Recibe pedido  │
    │ - Envía comando  │
    └──────────────────┘
```

---

## Recursos Adicionales

- [Documentación N8N](https://docs.n8n.io/)
- [Twilio WhatsApp API](https://www.twilio.com/docs/whatsapp)
- [Meta WhatsApp Business Platform](https://developers.facebook.com/docs/whatsapp)
- [Postman Collection para Pruebas](../tests/postman/)

---

## Checklist de Implementación

- [ ] Cuenta en N8N Cloud creada y configurada
- [ ] Workflow "Notificacion-Pedidos-WhatsApp" creado
- [ ] WhatsApp Business API configurado (Twilio/Meta)
- [ ] Variable N8N_WEBHOOK_URL configurada en .env
- [ ] Servicio qa-n8n ejecutándose
- [ ] Servicio de Pedidos llama a qa-n8n al crear pedido
- [ ] Prueba end-to-end exitosa
- [ ] Operador puede actualizar estados desde WhatsApp
- [ ] Logs de errores configurados y monitoreados

---

**¿Necesitas ayuda?**

Revisa la sección de [Solución de Problemas](#solución-de-problemas) o abre un issue en el repositorio.
