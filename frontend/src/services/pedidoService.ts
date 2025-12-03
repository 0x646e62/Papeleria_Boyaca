import { API_CONFIG, ENDPOINTS, AUTH_CONFIG } from "@/utils/constants";
import { Pedido, PedidoEnriquecido, DetallePedido, DetallePedidoEnriquecido } from "@/types";

const API_URL = `${API_CONFIG.GATEWAY_URL}${ENDPOINTS.PEDIDOS}`;

function getHeaders() {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/**
 * Normaliza Pedido plano
 */
function normalizePedido(p: any): Pedido {
  return {
    id: p.idPedido ?? p.id,
    idUsuario: p.idUsuario,
    total: Number(p.total ?? 0),
    estado: p.estado ?? "PENDIENTE",
    activo: p.activo ?? true,
    fechaCreacion: p.fechaCreacion ?? p.fecha_creacion,
    detalles: p.detalles ?? [],
  };
}

/**
 * Normaliza Pedido enriquecido
 */
function normalizePedidoEnriquecido(p: any): PedidoEnriquecido {
  return {
    id: p.idPedido ?? p.id,
    idUsuario: p.idUsuario,
    total: Number(p.total ?? 0),
    estado: p.estado ?? "PENDIENTE",
    activo: p.activo ?? true,
    fechaCreacion: p.fechaCreacion ?? p.fecha_creacion,
    usuarioNombre: p.usuario_nombre ?? p.usuarioNombre,
    detalles: (p.detalles ?? []).map((d: any): DetallePedidoEnriquecido => ({
      idDetalle: d.idDetalle ?? d.id_detalle,
      idProducto: d.idProducto ?? d.id_producto,
      cantidad: d.cantidad,
      subtotal: Number(d.subtotal),
      productoNombre: d.producto ?? d.producto_nombre,
      precioUnitario: Number(d.precioUnitario ?? d.precio_unitario),
    })),
  };
}

// 🔹 Crear pedido con detalles (plano)
export async function createPedido(data: {
  idUsuario: number;
  estado?: string;
  detalles: DetallePedido[];
}): Promise<Pedido> {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizePedido(await res.json());
}

// 🔹 Obtener pedido enriquecido por ID
export async function getPedido(id: number): Promise<PedidoEnriquecido> {
  const res = await fetch(`${API_URL}/${id}`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  return normalizePedidoEnriquecido(await res.json());
}

// 🔹 Listar todos los pedidos enriquecidos
export async function getPedidos(): Promise<PedidoEnriquecido[]> {
  const res = await fetch(API_URL, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizePedidoEnriquecido) : [];
}

// 🔹 Listar pedidos por usuario (plano)
export async function getPedidosByUsuario(idUsuario: number): Promise<Pedido[]> {
  const res = await fetch(`${API_URL}/usuario/${idUsuario}`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizePedido) : [];
}

// 🔹 Listar pedidos por usuario (enriquecido)
export async function getPedidosByUsuarioEnriquecido(idUsuario: number): Promise<PedidoEnriquecido[]> {
  const res = await fetch(`${API_URL}/usuario/${idUsuario}/enriquecido`, { headers: getHeaders() });

  if (res.status === 404) {
    // Usuario sin pedidos → devolvemos lista vacía
    return [];
  }

  if (!res.ok) {
    throw new Error(await res.text());
  }

  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizePedidoEnriquecido) : [];
}


// 🔹 Listar pedidos por estado (plano)
export async function getPedidosByEstado(estado: string): Promise<Pedido[]> {
  const res = await fetch(`${API_URL}/estado/${estado}`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizePedido) : [];
}

// 🔹 Actualizar estado del pedido (plano)
export async function updatePedidoEstado(id: number, estado: string): Promise<Pedido> {
  const res = await fetch(`${API_URL}/${id}/estado?estado=${estado}`, {
    method: "PATCH",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizePedido(await res.json());
}

// 🔹 Cancelar pedido (plano)
export async function cancelPedido(id: number): Promise<Pedido> {
  const res = await fetch(`${API_URL}/${id}/cancelar`, {
    method: "PATCH",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizePedido(await res.json());
}

// 🔹 Eliminar pedido
export async function deletePedido(id: number): Promise<boolean> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return true;
}
