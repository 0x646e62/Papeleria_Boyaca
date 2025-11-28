import { API_CONFIG, ENDPOINTS, AUTH_CONFIG } from "@/utils/constants";
import { Pedido, DetallePedido } from "@/types";

const API_URL = `${API_CONFIG.GATEWAY_URL}${ENDPOINTS.PEDIDOS}`;

function getHeaders() {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function normalizePedido(p: any): Pedido {
  return {
    id: p.idPedido ?? p.id,
    idUsuario: p.idUsuario,
    total: Number(p.total ?? 0),
    estado: p.estado ?? "PENDIENTE",
    activo: p.activo ?? true,
    fechaCreacion: p.fechaCreacion,
    detalles: p.detalles ?? [],
  };
}

// 🔹 Crear pedido con detalles
export async function createPedido(data: {
  idUsuario: number;
  estado?: string;
  detalles: DetallePedido[];
}) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizePedido(await res.json());
}

export async function getPedido(id: number) {
  const res = await fetch(`${API_URL}/${id}`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  return normalizePedido(await res.json());
}

export async function getPedidos() {
  const res = await fetch(API_URL, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizePedido) : [];
}

export async function getPedidosByUsuario(idUsuario: number) {
  const res = await fetch(`${API_URL}/usuario/${idUsuario}`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizePedido) : [];
}

export async function getPedidosByEstado(estado: string) {
  const res = await fetch(`${API_URL}/estado/${estado}`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizePedido) : [];
}

export async function updatePedidoEstado(id: number, estado: string) {
  const res = await fetch(`${API_URL}/${id}/estado?estado=${estado}`, {
    method: "PATCH",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizePedido(await res.json());
}

export async function cancelPedido(id: number) {
  const res = await fetch(`${API_URL}/${id}/cancelar`, {
    method: "PATCH",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizePedido(await res.json());
}

export async function deletePedido(id: number) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return true;
}
