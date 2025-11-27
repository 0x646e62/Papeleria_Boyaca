from abc import ABC, abstractmethod
from typing import Dict, Any


class NotificadorPort(ABC):

    @abstractmethod
    async def enviar_notificacion(self, datos: Dict[str, Any]) -> Dict[str, Any]:
        pass


class ActualizadorPedidosPort(ABC):

    @abstractmethod
    async def actualizar_estado(self, id_pedido: int, estado: str) -> Dict[str, Any]:
        pass
