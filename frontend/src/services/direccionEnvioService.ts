// src/services/direccionEnvioService.ts
import { API_CONFIG, ENDPOINTS, AUTH_CONFIG } from "@/utils/constants";
import { DireccionEnvio } from "@/types";

const API_URL = `${API_CONFIG.GATEWAY_URL}${ENDPOINTS.DIRECCIONES}`;

function getHeaders() {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// 🔹 Normaliza la respuesta del backend a tu modelo frontend
function normalizeDireccion(d: any): DireccionEnvio {
  return {
    id: d.idDireccion ?? d.id,
    usuarioId: d.idUsuario,
    direccion: d.direccion,
    ciudad: d.ciudad ?? "",
    pais: d.pais ?? "",
    codigoPostal: d.codigoPostal ?? "",
    activo: d.activo ?? true,
  };
}

// 🔹 Mapea tu modelo frontend al payload que espera el backend
function toBackendPayload(data: Partial<DireccionEnvio>) {
  return {
    idUsuario: data.usuarioId,
    direccion: data.direccion ?? "",
    ciudad: data.ciudad ?? "",
    pais: data.pais ?? "",
    codigoPostal: data.codigoPostal ?? "",
    activo: data.activo ?? true,
  };
}

// 🔹 Manejo seguro de respuestas (evita "body stream already read")
async function handleResponseSafe<T>(
  res: Response,
  normalize?: (data: any) => T
): Promise<T> {
  const contentType = res.headers.get("content-type") || "";
  const hasJson = contentType.includes("application/json");

  if (!res.ok) {
    let errMsg = res.statusText;
    try {
      if (hasJson) {
        const err = await res.json();
        errMsg = err?.message ?? JSON.stringify(err);
      } else {
        errMsg = await res.text();
      }
    } catch {
      // fallback
    }
    throw new Error(errMsg);
  }

  if (res.status === 204) {
    // No Content
    // @ts-expect-error permitir undefined
    return undefined;
  }

  if (!hasJson) {
    // puede ser texto vacío
    const txt = await res.text();
    return normalize ? normalize(txt) : (txt as any);
  }

  const data = await res.json();
  return normalize ? normalize(data) : data;
}

// 🔹 Crear dirección
export async function createDireccion(
  data: Partial<DireccionEnvio>
): Promise<DireccionEnvio> {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(toBackendPayload(data)),
  });
  return handleResponseSafe(res, normalizeDireccion);
}

// 🔹 Actualizar dirección
export async function updateDireccion(
  id: number,
  data: Partial<DireccionEnvio>
): Promise<DireccionEnvio> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(toBackendPayload(data)),
  });
  return handleResponseSafe(res, normalizeDireccion);
}

// 🔹 Obtener dirección por ID
export async function getDireccion(id: number): Promise<DireccionEnvio> {
  const res = await fetch(`${API_URL}/${id}`, { headers: getHeaders() });
  return handleResponseSafe(res, normalizeDireccion);
}

// 🔹 Listar todas las direcciones
export async function getDirecciones(): Promise<DireccionEnvio[]> {
  const res = await fetch(API_URL, { headers: getHeaders() });
  return handleResponseSafe(res, (data) =>
    Array.isArray(data) ? data.map(normalizeDireccion) : []
  );
}

// 🔹 Eliminar dirección
export async function deleteDireccion(id: number): Promise<boolean> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!res.ok) {
    let errMsg = await res.text();
    throw new Error(errMsg);
  }
  return true;
}

// 🔹 Toggle activo (activar/desactivar)
export async function toggleDireccionActiva(
  id: number,
  activo: boolean
): Promise<DireccionEnvio> {
  const direccion = await getDireccion(id); // trae la dirección completa
  const res = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(toBackendPayload({ ...direccion, activo })),
  });
  return handleResponseSafe(res, normalizeDireccion);
}

// 🔹 Obtener direcciones por usuario
export async function getDireccionesByUsuario(idUsuario: number): Promise<DireccionEnvio[]> {
  const res = await fetch(`${API_URL}/usuario/${idUsuario}`, { headers: getHeaders() });
  return handleResponseSafe(res, (data) =>
    Array.isArray(data) ? data.map(normalizeDireccion) : []
  );
}
