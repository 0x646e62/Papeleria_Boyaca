
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

function getHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function getUsers() {
  const res = await fetch(`${API_URL}/api/usuarios`, { headers: getHeaders() });
  if (!res.ok) throw new Error("Error al obtener usuarios");
  return res.json();
}

export async function getUser(id: number) {
  const res = await fetch(`${API_URL}/api/usuarios/${id}`, { headers: getHeaders() });
  if (!res.ok) throw new Error("Usuario no encontrado");
  return res.json();
}

export async function createUser(data: any) {
  const res = await fetch(`${API_URL}/api/usuarios`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear usuario");
  return res.json();
}

export async function updateUser(id: number, data: any) {
  const res = await fetch(`${API_URL}/api/usuarios/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar usuario");
  return res.json();
}

export async function deleteUser(id: number) {
  const res = await fetch(`${API_URL}/api/usuarios/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error("Error al eliminar usuario");
  return res.json();
}