// src/services/productService.ts
import { API_CONFIG, AUTH_CONFIG, ENDPOINTS } from "@/utils/constants";

const API_URL = `${API_CONFIG.GATEWAY_URL}${ENDPOINTS.PRODUCTOS}`;

function getHeaders() {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function normalizeProduct(p: any) {
  return {
    id: p.idProducto ?? p.id,
    nombre: p.nombre,
    descripcion: p.descripcion ?? "",
    precio: Number(p.precio),
    stock: Number(p.stock ?? 0),
    imagen: p.imagenUrl ?? "",
    idCategoria: p.idCategoria,
    activo: p.activo ?? true,
    fechaCreacion: p.fechaCreacion ?? null,
  };
}

// 🔹 Listar productos
export async function getProducts() {
  const res = await fetch(API_URL, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeProduct) : [];
}

// 🔹 Obtener producto por ID
export async function getProduct(id: number) {
  const res = await fetch(`${API_URL}/${id}`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  return normalizeProduct(await res.json());
}

// 🔹 Crear producto
export async function createProduct(data: any) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizeProduct(await res.json());
}

// 🔹 Actualizar producto
export async function updateProduct(id: number, data: any) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizeProduct(await res.json());
}

// 🔹 Eliminar producto
export async function deleteProduct(id: number) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return true;
}

// 🔹 Actualizar precio
export async function updateProductPrice(id: number, precio: number) {
  const res = await fetch(`${API_URL}/${id}/precio?precio=${precio}`, {
    method: "PATCH",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizeProduct(await res.json());
}

// 🔹 Actualizar stock
export async function updateProductStock(id: number, stock: number) {
  const res = await fetch(`${API_URL}/${id}/stock?stock=${stock}`, {
    method: "PATCH",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizeProduct(await res.json());
}

// 🔹 Verificar disponibilidad
export async function checkAvailability(id: number, cantidad: number) {
  const res = await fetch(`${API_URL}/${id}/disponibilidad?cantidad=${cantidad}`, {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return await res.json();
}
