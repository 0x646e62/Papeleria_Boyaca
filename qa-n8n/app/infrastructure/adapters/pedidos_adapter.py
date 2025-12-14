import httpx
import os
from typing import Dict, Any
from app.domain.ports import PedidosPort


class PedidosAdapter(PedidosPort):

    def __init__(self):
        self.pedidos_url = os.getenv('PEDIDOS_API_URL', 'http://localhost:8080/api/pedidos')

    async def actualizar_estado(self, id_pedido: int, estado: str, token: str) -> Dict[str, Any]:
        """
        Actualiza el estado de un pedido usando el INTERNAL_TOKEN para autenticación.
        El parámetro 'token' contiene el INTERNAL_TOKEN configurado en el entorno.
        """
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.patch(
                    f"{self.pedidos_url}/{id_pedido}/estado",
                    params={"estado": estado},
                    headers={
                        'X-Internal-Token': token,
                        'Content-Type': 'application/json'
                    }
                )

                if response.status_code not in [200, 201]:
                    raise httpx.HTTPStatusError(
                        f"Error al actualizar pedido: {response.status_code}",
                        request=response.request,
                        response=response
                    )

                return response.json()

        except httpx.HTTPStatusError as e:
            raise Exception(f"Error HTTP al actualizar pedido (código {e.response.status_code}): {str(e)}")
        except httpx.RequestError as e:
            raise Exception(f"Error de conexión al actualizar pedido: {str(e)}")
        except Exception as e:
            raise Exception(f"Error inesperado al actualizar pedido: {str(e)}")
