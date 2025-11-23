// src/services/roleService.ts
import { API_CONFIG, ENDPOINTS, AUTH_CONFIG } from "@/utils/constants";

const API_URL = `${API_CONFIG.GATEWAY_URL}${ENDPOINTS.ROLES}`;

function getHeaders() {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// 🔹 Listar roles
export async function getRoles() {
  const res = await fetch(API_URL, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data)
    ? data.map((r) => ({
        id: r.id,
        nombre: r.nombre ?? r.name ?? "",
        descripcion: r.descripcion ?? r.description ?? "",
        activo: r.activo ?? r.active ?? true,
      }))
    : [];
}


// 🔹 Obtener rol por ID
export async function getRole(id: number) {
  const res = await fetch(`${API_URL}/${id}`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const r = await res.json();
  return {
    id: r.id,
    nombre: r.nombre ?? r.name ?? "",
    descripcion: r.descripcion ?? r.description ?? "",
    activo: r.activo ?? r.active ?? true,
  };
}

// 🔹 Crear rol
export async function createRole(data: { nombre: string; descripcion?: string }) {
  const payload = {
    name: data.nombre,
    description: data.descripcion,
  };
  const res = await fetch(API_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// 🔹 Actualizar rol
export async function updateRole(
  id: number,
  data: { nombre: string; descripcion?: string; activo?: boolean }
) {
  const payload = {
    name: data.nombre,
    description: data.descripcion,
    active: data.activo,
  };
  const res = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// 🔹 Eliminar rol
export async function deleteRole(id: number) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return true;
}
