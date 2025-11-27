import httpx
import os
from typing import Dict, Any
from app.domain.ports import NotificadorPort


class N8NAdapter(NotificadorPort):

    def __init__(self):
        self.webhook_url = os.getenv('N8N_WEBHOOK_URL')
        if not self.webhook_url:
            raise ValueError("Variable de entorno N8N_WEBHOOK_URL no configurada")

    async def enviar_notificacion(self, datos: Dict[str, Any]) -> Dict[str, Any]:
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    self.webhook_url,
                    json=datos,
                    headers={'Content-Type': 'application/json'}
                )

                if response.status_code not in [200, 201]:
                    raise httpx.HTTPStatusError(
                        f"El webhook de n8n respondió con código {response.status_code}: {response.text}",
                        request=response.request,
                        response=response
                    )

                return response.json() if response.text else {"status": "ok"}

        except httpx.HTTPStatusError as e:
            raise Exception(f"Error HTTP al enviar a n8n (código {e.response.status_code}): {str(e)}")
        except httpx.RequestError as e:
            raise Exception(f"Error de conexión al enviar a n8n: {str(e)}")
        except Exception as e:
            raise Exception(f"Error inesperado al enviar a n8n: {str(e)}")
