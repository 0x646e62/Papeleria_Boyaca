from abc import ABC, abstractmethod
from typing import Dict, Any


class NotificadorPort(ABC):

    @abstractmethod
    async def enviar_notificacion(self, datos: Dict[str, Any]) -> Dict[str, Any]:
        pass


class AuthPort(ABC):

    @abstractmethod
    async def obtener_token(self) -> str:
        pass


class PedidosPort(ABC):

    @abstractmethod
    async def actualizar_estado(self, id_pedido: int, estado: str, token: str) -> Dict[str, Any]:
        pass


class ActualizadorPedidosPort(ABC):

    @abstractmethod
    async def actualizar_estado(self, id_pedido: int, estado: str) -> Dict[str, Any]:
        pass
