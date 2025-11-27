from functools import lru_cache
from app.infrastructure.adapters import N8NAdapter
from app.application.services import NotificacionService


@lru_cache()
def get_n8n_adapter() -> N8NAdapter:
    return N8NAdapter()


def get_notificacion_service() -> NotificacionService:
    n8n_adapter = get_n8n_adapter()
    return NotificacionService(notificador=n8n_adapter)
