// src/services/usersService.ts
import { API_CONFIG, AUTH_CONFIG, ENDPOINTS } from "@/utils/constants";
import { Usuario } from "@/types";

const USUARIOS_URL = `${API_CONFIG.GATEWAY_URL}${ENDPOINTS.USUARIOS}`;
const AUTH_URL = `${API_CONFIG.GATEWAY_URL}${ENDPOINTS.LOGIN.replace('/login', '')}`;

function getHeaders() {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function normalizeUser(u: any): Usuario {
  return {
    id: u.id_usuario ?? u.id,
    nombre: u.nombre ?? "",
    email: u.email,
    activo: u.activo ?? true,
    idRol: u.id_rol ?? u.idRol ?? u.rolId,
    rolNombre: u.rol?.nombre ?? null,
    fechaCreacion: u.fecha_creacion ?? null,
    role: u.role,
  };
}

// 🔹 Listar usuarios
export async function getUsers(): Promise<Usuario[]> {
  const res = await fetch(USUARIOS_URL, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeUser) : [];
}

// 🔹 Obtener usuario por ID
export async function getUser(id: number): Promise<Usuario> {
  const res = await fetch(`${USUARIOS_URL}/${id}`, { headers: getHeaders() });
  if (!res.ok) throw new Error(await res.text());
  return normalizeUser(await res.json());
}

// 🔹 Crear usuario — pasa por autenticacion (registra en Supabase + BD)
export async function createUser(data: {
  nombre: string;
  email: string;
  password: string;
  idRol?: number;
}): Promise<{ message: string }> {
  const res = await fetch(`${AUTH_URL}/register`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      nombre: data.nombre,
      email: data.email,
      password: data.password,
      idRol: data.idRol ?? 2,       // ✅ pasar rol
      recaptchaToken: "ADMIN_BYPASS",
    }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// 🔹 Actualizar usuario — solo nombre, rol, activo (sin contraseña)
export async function updateUser(id: number, data: Partial<Usuario>): Promise<Usuario> {
  const payload: any = {
    nombre: data.nombre,
    email: data.email,
    idRol: Number(data.idRol),
    activo: data.activo ?? true,
  };

  const res = await fetch(`${USUARIOS_URL}/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizeUser(await res.json());
}

// 🔹 Eliminar usuario
export async function deleteUser(id: number): Promise<boolean> {
  const res = await fetch(`${USUARIOS_URL}/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return true;
}

// 🔹 Obtener usuario por email
export async function getUsuarioByEmail(email: string): Promise<Usuario> {
  const res = await fetch(`${USUARIOS_URL}/email/${encodeURIComponent(email)}`, {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error(await res.text());
  return normalizeUser(await res.json());
}
