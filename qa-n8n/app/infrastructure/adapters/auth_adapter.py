import os
from app.domain.ports import AuthPort


class AuthAdapter(AuthPort):
    """
    Adaptador de autenticación que retorna el INTERNAL_TOKEN para 
    comunicación segura entre microservicios.
    """

    def __init__(self):
        self.internal_token = os.getenv('INTERNAL_TOKEN')
        
        if not self.internal_token:
            raise ValueError("Variable de entorno INTERNAL_TOKEN no configurada")

    async def obtener_token(self) -> str:
        """
        Retorna el INTERNAL_TOKEN configurado en el entorno.
        Este token se usa para autenticación entre microservicios.
        """
        return self.internal_token
