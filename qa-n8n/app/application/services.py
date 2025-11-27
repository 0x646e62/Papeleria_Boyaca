from app.domain.models import PedidoNotificacion, NotificacionRespuesta, ActualizacionEstado, ActualizacionRespuesta
from app.domain.ports import NotificadorPort, ActualizadorPedidosPort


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


class ActualizacionService:

    def __init__(self, actualizador_pedidos: ActualizadorPedidosPort):
        self.actualizador_pedidos = actualizador_pedidos

    async def actualizar_estado(self, actualizacion: ActualizacionEstado) -> ActualizacionRespuesta:
        try:
            await self.actualizador_pedidos.actualizar_estado(
                actualizacion.idPedido,
                actualizacion.estado
            )
            return ActualizacionRespuesta(
                status="ok",
                mensaje=f"Estado del pedido {actualizacion.idPedido} actualizado a {actualizacion.estado}"
            )
        except Exception as e:
            raise Exception(f"Error al actualizar estado: {str(e)}")
