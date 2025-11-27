from functools import lru_cache
from app.infrastructure.adapters import N8NAdapter, AuthAdapter, PedidosAdapter
from app.application.services import NotificacionService, ActualizacionService


@lru_cache()
def get_n8n_adapter() -> N8NAdapter:
    return N8NAdapter()


@lru_cache()
def get_auth_adapter() -> AuthAdapter:
    return AuthAdapter()


@lru_cache()
def get_pedidos_adapter() -> PedidosAdapter:
    return PedidosAdapter()


def get_notificacion_service() -> NotificacionService:
    n8n_adapter = get_n8n_adapter()
    return NotificacionService(notificador=n8n_adapter)


def get_actualizacion_service() -> ActualizacionService:
    auth_adapter = get_auth_adapter()
    pedidos_adapter = get_pedidos_adapter()
    return ActualizacionService(auth_adapter=auth_adapter, pedidos_adapter=pedidos_adapter)
