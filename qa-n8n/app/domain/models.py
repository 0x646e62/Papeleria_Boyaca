from pydantic import BaseModel, Field, field_validator
from typing import List
from decimal import Decimal


class DetallePedido(BaseModel):
    producto: str = Field(..., min_length=1)
    cantidad: int = Field(..., gt=0)
    precioUnitario: Decimal = Field(..., gt=0)

    class Config:
        json_schema_extra = {
            "example": {
                "producto": "Arroz",
                "cantidad": 2,
                "precioUnitario": 15000
            }
        }


class PedidoNotificacion(BaseModel):
    idPedido: int = Field(..., gt=0)
    idUsuario: int = Field(..., gt=0)
    usuarioNombre: str = Field(..., min_length=1)
    usuarioTelefono: str = Field(..., pattern=r"^\d{10,15}$")
    total: Decimal = Field(..., gt=0)
    estado: str
    detalles: List[DetallePedido] = Field(..., min_items=1)

    @field_validator('estado')
    @classmethod
    def validar_estado(cls, v: str) -> str:
        estados_validos = ['PENDIENTE', 'PROCESANDO', 'ENVIADO', 'ENTREGADO', 'CANCELADO']
        if v.upper() not in estados_validos:
            raise ValueError(f'Estado debe ser uno de: {", ".join(estados_validos)}')
        return v.upper()

    class Config:
        json_schema_extra = {
            "example": {
                "idPedido": 1,
                "idUsuario": 5,
                "usuarioNombre": "Juan Pérez",
                "usuarioTelefono": "573001234567",
                "total": 45000,
                "estado": "PENDIENTE",
                "detalles": [
                    {
                        "producto": "Arroz",
                        "cantidad": 2,
                        "precioUnitario": 15000
                    },
                    {
                        "producto": "Azúcar",
                        "cantidad": 3,
                        "precioUnitario": 5000
                    }
                ]
            }
        }


class NotificacionRespuesta(BaseModel):
    status: str
    mensaje: str

    class Config:
        json_schema_extra = {
            "example": {
                "status": "ok",
                "mensaje": "Enviado a n8n correctamente"
            }
        }


class ActualizacionEstado(BaseModel):
    idPedido: int = Field(..., gt=0)
    estado: str

    @field_validator('estado')
    @classmethod
    def validar_estado(cls, v: str) -> str:
        estados_validos = ['PENDIENTE', 'PROCESANDO', 'ENVIADO', 'ENTREGADO', 'CANCELADO']
        if v.upper() not in estados_validos:
            raise ValueError(f'Estado debe ser uno de: {", ".join(estados_validos)}')
        return v.upper()

    class Config:
        json_schema_extra = {
            "example": {
                "idPedido": 1,
                "estado": "ENVIADO"
            }
        }


class ActualizacionRespuesta(BaseModel):
    status: str
    mensaje: str

    class Config:
        json_schema_extra = {
            "example": {
                "status": "ok",
                "mensaje": "Estado actualizado correctamente"
            }
        }
