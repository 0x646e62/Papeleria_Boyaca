import { API_CONFIG, AUTH_CONFIG, ENDPOINTS } from "@/utils/constants";

const API_URL = `${API_CONFIG.GATEWAY_URL}${ENDPOINTS.USUARIOS}`;

function getHeaders() {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function normalizeUser(u: any) {
  return {
    id: u.id_usuario ?? u.id,
    nombre: u.nombre,
    email: u.email,
    activo: u.activo,
    idRol: u.id_rol ?? u.idRol ?? u.rolId ?? "",
    rolNombre: u.rol?.nombre ?? null,
    fechaCreacion: u.fecha_creacion ?? null,
  };
}

// 🔹 Listar usuarios
export async function getUsers() {
  const res = await fetch(API_URL, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeUser) : [];
}

// 🔹 Obtener usuario por ID
export async function getUser(id: number) {
  const res = await fetch(`${API_URL}/${id}`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return normalizeUser(data);
}

// 🔹 Crear usuario
export async function createUser(data: any) {
  const payload = {
    nombre: data.nombre,
    email: data.email,
    idRol: Number(data.idRol),
    activo: data.activo ?? true,
    contrasena: data.contrasena,
  };

  const res = await fetch(API_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// 🔹 Actualizar usuario
export async function updateUser(id: number, data: any) {
  const payload: any = {
    nombre: data.nombre,
    email: data.email,
    idRol: Number(data.idRol),
    activo: data.activo ?? true,
  };

  if (data.contrasena) {
    payload.contrasena = data.contrasena;
  }

  const res = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// 🔹 Eliminar usuario
export async function deleteUser(id: number) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return true;
}

// 🔹 Obtener usuario por email
export async function getUsuarioByEmail(email: string) {
  const res = await fetch(`${API_URL}/email/${encodeURIComponent(email)}`, {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return normalizeUser(data);
}
