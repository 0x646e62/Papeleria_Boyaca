from app.domain.models import PedidoNotificacion, NotificacionRespuesta
from app.domain.ports import NotificadorPort


class NotificacionService:

    def __init__(self, notificador: NotificadorPort):
        self.notificador = notificador

    async def notificar_pedido(self, pedido: PedidoNotificacion) -> NotificacionRespuesta:
        pedido_dict = pedido.model_dump(mode='json')

        try:
            await self.notificador.enviar_notificacion(pedido_dict)
            return NotificacionRespuesta(
                status="ok",
                mensaje="Enviado a n8n correctamente"
            )
        except Exception as e:
            raise Exception(f"Error al enviar notificación: {str(e)}")
