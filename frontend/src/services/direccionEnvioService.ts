// src/services/direccionEnvioService.ts
import { API_CONFIG, AUTH_CONFIG } from "@/utils/constants";

const API_URL = `${API_CONFIG.GATEWAY_URL}/direcciones-envio`;

function getHeaders() {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function normalizeDireccion(d: any) {
  return {
    id: d.idDireccion ?? d.id,
    idUsuario: d.idUsuario,
    direccion: d.direccion,
    ciudad: d.ciudad ?? "",
    pais: d.pais ?? "",
    codigoPostal: d.codigoPostal ?? "",
    activo: d.activo ?? true,
  };
}

// 🔹 Crear dirección
export async function createDireccion(data: any) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizeDireccion(await res.json());
}

// 🔹 Actualizar dirección
export async function updateDireccion(id: number, data: any) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizeDireccion(await res.json());
}

// 🔹 Obtener dirección por ID
export async function getDireccion(id: number) {
  const res = await fetch(`${API_URL}/${id}`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  return normalizeDireccion(await res.json());
}

// 🔹 Listar todas las direcciones
export async function getDirecciones() {
  const res = await fetch(API_URL, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeDireccion) : [];
}

// 🔹 Obtener direcciones por usuario
export async function getDireccionesByUsuario(idUsuario: number) {
  const res = await fetch(`${API_URL}/usuario/${idUsuario}`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeDireccion) : [];
}

// 🔹 Obtener direcciones activas
export async function getDireccionesActivas() {
  const res = await fetch(`${API_URL}/activas`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeDireccion) : [];
}

// 🔹 Obtener direcciones activas de un usuario
export async function getDireccionesActivasByUsuario(idUsuario: number, activo: boolean = true) {
  const res = await fetch(`${API_URL}/usuario/${idUsuario}/activas?activo=${activo}`, { 
    headers: getHeaders() 
  });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeDireccion) : [];
}

// 🔹 Eliminar dirección
export async function deleteDireccion(id: number) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return true;
}
