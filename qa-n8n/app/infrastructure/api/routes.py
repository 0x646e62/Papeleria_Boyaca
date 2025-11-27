"""
Rutas API - Capa de Infraestructura
Define los endpoints REST de la aplicación
"""
from fastapi import APIRouter, Depends, HTTPException, status
from app.domain.models import PedidoNotificacion, NotificacionRespuesta
from app.application.services import NotificacionService
from app.infrastructure.api.dependencies import get_notificacion_service


router = APIRouter(
    prefix="/api/n8n",
    tags=["Notificaciones N8N"]
)


@router.post(
    "/notificar",
    response_model=NotificacionRespuesta,
    status_code=status.HTTP_200_OK,
    summary="Notificar pedido a N8N",
    description="""
    Recibe los datos completos de un pedido y los envía al webhook de n8n.

    **No realiza consultas a otros servicios** - toda la información debe venir en el payload.

    El webhook de n8n se configura mediante la variable de entorno `N8N_WEBHOOK_URL`.
    """
)
async def notificar_pedido(
    pedido: PedidoNotificacion,
    servicio: NotificacionService = Depends(get_notificacion_service)
) -> NotificacionRespuesta:
    """
    Endpoint para notificar un pedido a n8n

    Args:
        pedido: Datos completos del pedido (validados por Pydantic)
        servicio: Servicio de notificación (inyectado)

    Returns:
        Confirmación del envío exitoso

    Raises:
        HTTPException 500: Si el webhook de n8n no está configurado o hay error al enviar
        HTTPException 400: Si los datos del pedido son inválidos
    """
    try:
        resultado = await servicio.notificar_pedido(pedido)
        return resultado

    except ValueError as e:
        # Error de configuración (webhook no configurado)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error de configuración: {str(e)}"
        )

    except Exception as e:
        # Error al enviar al webhook
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error al enviar notificación: {str(e)}"
        )


@router.get(
    "/health",
    status_code=status.HTTP_200_OK,
    summary="Health check",
    description="Verifica que el servicio esté funcionando correctamente"
)
async def health_check():
    """
    Endpoint de health check para verificar el estado del servicio

    Returns:
        Estado del servicio
    """
    import os

    webhook_configured = bool(os.getenv('N8N_WEBHOOK_URL'))

    return {
        "status": "healthy" if webhook_configured else "degraded",
        "service": "qa-n8n",
        "webhook_configured": webhook_configured
    }
