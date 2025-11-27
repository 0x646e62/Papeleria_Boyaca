"""
Adaptadores - Capa de Infraestructura
Implementaciones concretas de los puertos
"""
from .n8n_adapter import N8NAdapter
from .auth_adapter import AuthAdapter
from .pedidos_adapter import PedidosAdapter

__all__ = ['N8NAdapter', 'AuthAdapter', 'PedidosAdapter']
