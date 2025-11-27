import httpx
import os
from app.domain.ports import AuthPort


class AuthAdapter(AuthPort):

    def __init__(self):
        self.auth_url = os.getenv('AUTH_API_URL', 'http://localhost:8080/api/auth')
        self.username = os.getenv('ADMIN_USERNAME')
        self.password = os.getenv('ADMIN_PASSWORD')

        if not self.username or not self.password:
            raise ValueError("Variables de entorno ADMIN_USERNAME y ADMIN_PASSWORD no configuradas")

    async def obtener_token(self) -> str:
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.post(
                    f"{self.auth_url}/login",
                    json={
                        "username": self.username,
                        "password": self.password
                    },
                    headers={'Content-Type': 'application/json'}
                )

                if response.status_code != 200:
                    raise httpx.HTTPStatusError(
                        f"Error de autenticación: {response.status_code}",
                        request=response.request,
                        response=response
                    )

                data = response.json()
                return data.get('token')

        except httpx.HTTPStatusError as e:
            raise Exception(f"Error HTTP al autenticar (código {e.response.status_code}): {str(e)}")
        except httpx.RequestError as e:
            raise Exception(f"Error de conexión al autenticar: {str(e)}")
        except Exception as e:
            raise Exception(f"Error inesperado al autenticar: {str(e)}")
