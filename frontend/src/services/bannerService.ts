const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// 📖 Lectura — anon key
function getHeaders(contentType = "application/json") {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    "Content-Type": contentType,
  };
}

// ✏️ Escritura — supabaseToken del admin
function getAdminHeaders(contentType = "application/json") {
  const token = localStorage.getItem("supabase_token") ?? SUPABASE_ANON_KEY;
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${token}`,
    "Content-Type": contentType,
  };
}

export interface Banner {
  id: number;
  titulo: string;
  subtitulo: string;
  imagen_url: string;
  activo: boolean;
  orden: number;
}

// 🔹 Público — solo activos
export async function getActiveBanners(): Promise<Banner[]> {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/banners?activo=eq.true&order=orden.asc`,
    { headers: getHeaders() },
  );
  if (!res.ok) throw new Error("Error cargando banners");
  return res.json();
}

// 🔹 Admin — todos
export async function getBanners(): Promise<Banner[]> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/banners?order=orden.asc`, {
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error("Error cargando banners");
  return res.json();
}

// 🔹 Subir imagen
export async function uploadBannerImage(file: File): Promise<string> {
  const filename = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;

  const res = await fetch(
    `${SUPABASE_URL}/storage/v1/object/banners/${filename}`,
    {
      method: "POST",
      headers: getAdminHeaders(file.type),
      body: file,
    },
  );

  if (!res.ok) {
    const error = await res.text();
    console.error("Storage error:", error);
    throw new Error(`Error subiendo imagen: ${error}`);
  }

  return `${SUPABASE_URL}/storage/v1/object/public/banners/${filename}`;
}

// 🔹 Eliminar imagen (silencia errores — imagen puede no existir)
async function deleteBannerImage(imageUrl: string): Promise<void> {
  const filename = imageUrl.split("/banners/")[1];
  if (!filename) return;

  try {
    await fetch(`${SUPABASE_URL}/storage/v1/object/banners/${filename}`, {
      method: "DELETE",
      headers: getAdminHeaders(),
    });
  } catch {
    console.warn("⚠️ No se pudo eliminar imagen del Storage:", filename);
  }
}

// 🔹 Crear banner
export async function createBanner(data: {
  titulo: string;
  subtitulo?: string;
  imagen_url: string;
  orden?: number;
}): Promise<void> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/banners`, {
    method: "POST",
    headers: { ...getAdminHeaders(), Prefer: "return=representation" },
    body: JSON.stringify({ ...data, activo: true }),
  });
  if (!res.ok) throw new Error("Error creando banner");
}

// ✏️ Editar banner (titulo, subtitulo y opcionalmente imagen)
export async function updateBanner(
  id: number,
  data: {
    titulo: string;
    subtitulo?: string;
    imagen_url?: string;   // solo si cambió la imagen
  },
  oldImageUrl?: string,    // para borrar la imagen anterior si se sube una nueva
): Promise<void> {
  // Si hay imagen nueva, eliminar la anterior del Storage
  if (data.imagen_url && oldImageUrl) {
    await deleteBannerImage(oldImageUrl).catch(() => {});
  }

  const res = await fetch(`${SUPABASE_URL}/rest/v1/banners?id=eq.${id}`, {
    method: "PATCH",
    headers: { ...getAdminHeaders(), Prefer: "return=representation" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error actualizando banner");
}

// 🔹 Activar / desactivar
export async function toggleBanner(id: number, activo: boolean): Promise<void> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/banners?id=eq.${id}`, {
    method: "PATCH",
    headers: { ...getAdminHeaders(), Prefer: "return=representation" },
    body: JSON.stringify({ activo }),
  });
  if (!res.ok) throw new Error("Error actualizando banner");
}

// 🔹 Eliminar banner + imagen
export async function deleteBanner(id: number, imageUrl: string): Promise<void> {
  await deleteBannerImage(imageUrl).catch(() => {}); // silenciar error de Storage
  const res = await fetch(`${SUPABASE_URL}/rest/v1/banners?id=eq.${id}`, {
    method: "DELETE",
    headers: getAdminHeaders(),
  });
  if (!res.ok) throw new Error("Error eliminando banner");
}