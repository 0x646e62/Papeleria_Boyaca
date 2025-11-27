from app.domain.models import PedidoNotificacion, NotificacionRespuesta, ActualizacionEstado, ActualizacionRespuesta
from app.domain.ports import NotificadorPort, AuthPort, PedidosPort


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

    def __init__(self, auth_adapter: AuthPort, pedidos_adapter: PedidosPort):
        self.auth_adapter = auth_adapter
        self.pedidos_adapter = pedidos_adapter

    async def actualizar_estado(self, actualizacion: ActualizacionEstado) -> ActualizacionRespuesta:
        try:
            token = await self.auth_adapter.obtener_token()
            await self.pedidos_adapter.actualizar_estado(
                actualizacion.idPedido,
                actualizacion.estado,
                token
            )
            return ActualizacionRespuesta(
                status="ok",
                mensaje=f"Estado del pedido {actualizacion.idPedido} actualizado a {actualizacion.estado}"
            )
        except Exception as e:
            raise Exception(f"Error al actualizar estado: {str(e)}")
