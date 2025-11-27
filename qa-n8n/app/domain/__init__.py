"""
Capa de Dominio
Contiene la lógica de negocio pura, modelos y puertos
"""
from .models import PedidoNotificacion, DetallePedido, NotificacionRespuesta
from .ports import NotificadorPort

__all__ = [
    'PedidoNotificacion',
    'DetallePedido',
    'NotificacionRespuesta',
    'NotificadorPort'
]
