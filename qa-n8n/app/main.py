"""
Punto de entrada principal de la aplicación FastAPI
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.infrastructure.api import router
import os


# Crear la aplicación FastAPI
app = FastAPI(
    title="QA-N8N Microservice",
    description="""
    Microservicio independiente para notificar pedidos a n8n Cloud.

    ## Características

    * Recibe datos completos de pedidos (no consulta otros servicios)
    * Valida los datos con Pydantic
    * Envía la información a un webhook de n8n configurado
    * Arquitectura hexagonal para máxima flexibilidad

    ## Flujo de notificación

    1. El servicio de Pedidos crea un pedido
    2. Envía los datos completos a este microservicio
    3. Este microservicio valida y envía a n8n
    4. N8n procesa y envía a WhatsApp Business
    5. El operador puede actualizar el estado desde WhatsApp
    """,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # En producción, especificar orígenes permitidos
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Incluir las rutas
app.include_router(router)


@app.get("/", tags=["Root"])
async def root():
    """Endpoint raíz con información del servicio"""
    return {
        "service": "qa-n8n",
        "version": "1.0.0",
        "status": "running",
        "webhook_configured": bool(os.getenv('N8N_WEBHOOK_URL')),
        "docs": "/docs"
    }


@app.on_event("startup")
async def startup_event():
    """Evento que se ejecuta al iniciar la aplicación"""
    print("=" * 50)
    print("QA-N8N Microservice iniciado")
    print("=" * 50)

    webhook_url = os.getenv('N8N_WEBHOOK_URL')
    if webhook_url:
        # Mostrar solo los primeros y últimos caracteres de la URL por seguridad
        masked_url = f"{webhook_url[:20]}...{webhook_url[-10:]}" if len(webhook_url) > 30 else webhook_url
        print(f"✓ Webhook N8N configurado: {masked_url}")
    else:
        print("⚠ WARNING: Variable N8N_WEBHOOK_URL no configurada")
        print("  El servicio funcionará pero fallará al enviar notificaciones")

    print("=" * 50)


@app.on_event("shutdown")
async def shutdown_event():
    """Evento que se ejecuta al detener la aplicación"""
    print("QA-N8N Microservice detenido")


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "8088"))

    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=port,
        reload=True  # Solo para desarrollo
    )
