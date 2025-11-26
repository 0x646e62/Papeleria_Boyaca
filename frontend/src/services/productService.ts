// src/services/productService.ts
import { ProductFormValues } from "@/pages/products/ProductForm";
import { Producto } from "@/types";
import { API_CONFIG, AUTH_CONFIG, ENDPOINTS } from "@/utils/constants";

const useMock = import.meta.env.VITE_USE_MOCK === "true"; // 🔹 Detectar modo mock
const BASE_URL = useMock ? "http://localhost:3001" : API_CONFIG.GATEWAY_URL;
const API_URL = useMock ? `${BASE_URL}/productos` : `${API_CONFIG.GATEWAY_URL}${ENDPOINTS.PRODUCTOS}`;

function getHeaders() {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  return {
    "Content-Type": "application/json",
    ...(token && !useMock ? { Authorization: `Bearer ${token}` } : {}), 
    // 🔹 En mock no necesitas Authorization
  };
}

function normalizeProduct(p: any) {
  return {
    id: p.idProducto ?? p.id,
    nombre: p.nombre,
    descripcion: p.descripcion ?? "",
    precio: Number(p.precio),
    stock: Number(p.stock ?? 0),
    imagenUrl: p.imagenUrl ?? "",   // 👈 ahora usamos imagenUrl, igual que en types.ts y backend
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
export async function createProduct(data: ProductFormValues) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizeProduct(await res.json());
}

export async function updateProduct(id: number, data: ProductFormValues) {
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
  if (useMock) {
    // 🔹 En mock no existe PATCH, usamos PUT
    const product = await getProduct(id);
    return updateProduct(id, { ...product, precio });
  }
  const res = await fetch(`${API_URL}/${id}/precio?precio=${precio}`, {
    method: "PATCH",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizeProduct(await res.json());
}

// 🔹 Actualizar stock
export async function updateProductStock(id: number, stock: number) {
  if (useMock) {
    const product = await getProduct(id);
    return updateProduct(id, { ...product, stock });
  }
  const res = await fetch(`${API_URL}/${id}/stock?stock=${stock}`, {
    method: "PATCH",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizeProduct(await res.json());
}

// 🔹 Verificar disponibilidad
export async function checkAvailability(id: number, cantidad: number) {
  if (useMock) {
    const product = await getProduct(id);
    return { disponible: product.stock >= cantidad };
  }
  const res = await fetch(`${API_URL}/${id}/disponibilidad?cantidad=${cantidad}`, {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return await res.json();
}
