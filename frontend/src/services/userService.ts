import { API_CONFIG, AUTH_CONFIG, ENDPOINTS } from "@/utils/constants";

const useMock = import.meta.env.VITE_USE_MOCK === "true";
const BASE_URL = useMock ? "http://localhost:3001" : API_CONFIG.GATEWAY_URL;
const API_URL = useMock
  ? `${BASE_URL}/usuarios`
  : `${API_CONFIG.GATEWAY_URL}${ENDPOINTS.USUARIOS}`;

function getHeaders() {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  return {
    "Content-Type": "application/json",
    ...(token && !useMock ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function normalizeUser(u: any) {
  return {
    id: u.id_usuario ?? u.id, // PK correcto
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
  const userData = Array.isArray(data) ? data[0] : data;
  return normalizeUser(userData);
}

// 🔹 Crear usuario
export async function createUser(data: any) {
  const payload: any = {
    nombre: data.nombre,
    email: data.email,
    idRol: Number(data.idRol),   // coincide con UsuarioRequest.getIdRol()
    activo: data.activo ?? true,
    contrasena: data.contrasena, // nombre correcto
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
    payload.contrasena = data.contrasena; // solo si se cambia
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

export async function getUsuarioByEmail(email: string) {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/email/${encodeURIComponent(email)}`, {
    headers,
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }

  const data = await res.json();
  const userData = Array.isArray(data) ? data[0] : data;
  return normalizeUser(userData);
}
