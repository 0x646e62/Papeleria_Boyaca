import { useEffect, useRef, useState } from "react";
import { Icon } from "@/ui/icons";
import toast, { Toaster } from "react-hot-toast";
import {
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  toggleBanner,
  uploadBannerImage,
  Banner,
} from "@/services/bannerService";
import { ConfirmModal } from "@/components/ConfirmModal";

export default function BannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [form, setForm] = useState({ titulo: "", subtitulo: "" });
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deletingUrl, setDeletingUrl] = useState<string>("");
  const [deleting, setDeleting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [editForm, setEditForm] = useState({ titulo: "", subtitulo: "" });
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editPreviewUrl, setEditPreviewUrl] = useState("");
  const [editUploading, setEditUploading] = useState(false);
  const editInputRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    setLoading(true);
    try {
      setBanners(await getBanners());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    setPreviewFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleSubmit = async () => {
    if (!previewFile || !form.titulo.trim()) return;
    setUploading(true);
    try {
      const imagen_url = await uploadBannerImage(previewFile);
      await createBanner({
        titulo: form.titulo,
        subtitulo: form.subtitulo,
        imagen_url,
        orden: banners.length + 1,
      });
      setForm({ titulo: "", subtitulo: "" });
      setPreviewFile(null);
      setPreviewUrl("");
      await load();
      toast.success("Banner guardado correctamente ✅");
    } catch {
      toast.error("Error subiendo el banner ❌");
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (banner: Banner) => {
    setEditingBanner(banner);
    setEditForm({ titulo: banner.titulo, subtitulo: banner.subtitulo ?? "" });
    setEditFile(null);
    setEditPreviewUrl(banner.imagen_url);
  };

  const handleEditFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    setEditFile(file);
    setEditPreviewUrl(URL.createObjectURL(file));
  };

  const handleEditSubmit = async () => {
    if (!editingBanner || !editForm.titulo.trim()) return;
    setEditUploading(true);
    try {
      let imagen_url: string | undefined;
      if (editFile) {
        imagen_url = await uploadBannerImage(editFile);
      }
      await updateBanner(
        editingBanner.id,
        {
          titulo: editForm.titulo,
          subtitulo: editForm.subtitulo,
          ...(imagen_url ? { imagen_url } : {}),
        },
        imagen_url ? editingBanner.imagen_url : undefined,
      );
      await load();
      toast.success("Banner actualizado ✅");
      setEditingBanner(null);
    } catch {
      toast.error("Error actualizando el banner ❌");
    } finally {
      setEditUploading(false);
    }
  };

  const handleDelete = (id: number, imageUrl: string) => {
    setDeletingId(id);
    setDeletingUrl(imageUrl);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingId) return;
    setDeleting(true);
    try {
      await deleteBanner(deletingId, deletingUrl);
      await load();
      toast.success("Banner eliminado 🗑️");
    } catch {
      toast.error("Error eliminando el banner ❌");
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
      setDeletingId(null);
      setDeletingUrl("");
    }
  };

  const handleToggle = async (id: number, activo: boolean) => {
    try {
      await toggleBanner(id, !activo);
      await load();
      toast.success(activo ? "Banner desactivado" : "Banner activado ✅");
    } catch {
      toast.error("Error actualizando el banner ❌");
    }
  };

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--color-turquoise)]">
          Gestión de Banners
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Los banners activos se muestran en la página principal
        </p>
      </div>

      {/* Formulario crear */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-4">
        <h2 className="font-semibold text-gray-700">Agregar nuevo banner</h2>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl cursor-pointer transition-all flex flex-col items-center justify-center gap-2 overflow-hidden
            ${dragging
              ? "border-[var(--color-turquoise)] bg-[var(--color-turquoise)]/5"
              : "border-gray-200 hover:border-[var(--color-turquoise)]"
            } ${previewUrl ? "h-48" : "h-32"}`}
        >
          {previewUrl ? (
            <img src={previewUrl} className="w-full h-full object-cover" alt="preview" />
          ) : (
            <>
              <Icon name="upload" size={28} className="text-gray-400" />
              <p className="text-sm text-gray-400 text-center px-4">
                Arrastra una imagen aquí o haz clic para seleccionar
              </p>
              <p className="text-xs text-gray-300">JPG, PNG o WEBP · Máx 5MB</p>
            </>
          )}
        </div>

        {previewUrl && (
          <button
            onClick={(e) => { e.stopPropagation(); setPreviewFile(null); setPreviewUrl(""); }}
            className="text-xs text-red-400 hover:text-red-600 transition"
          >
            × Quitar imagen
          </button>
        )}

        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp"
          className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />

        <input type="text" placeholder="Título del banner *" value={form.titulo}
          onChange={(e) => setForm((p) => ({ ...p, titulo: e.target.value }))}
          className="w-full border rounded-xl p-3 text-sm outline-none focus:border-[var(--color-turquoise)] focus:ring-1 focus:ring-[var(--color-turquoise)]" />
        <input type="text" placeholder="Subtítulo (opcional)" value={form.subtitulo}
          onChange={(e) => setForm((p) => ({ ...p, subtitulo: e.target.value }))}
          className="w-full border rounded-xl p-3 text-sm outline-none focus:border-[var(--color-turquoise)] focus:ring-1 focus:ring-[var(--color-turquoise)]" />

        <button onClick={handleSubmit}
          disabled={uploading || !previewFile || !form.titulo.trim()}
          className="flex items-center gap-2 bg-[var(--color-turquoise)] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[var(--color-coral)] transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Icon name={uploading ? "spinner" : "save"} className={uploading ? "animate-spin" : ""} />
          {uploading ? "Subiendo..." : "Guardar banner"}
        </button>
      </div>

      {/* Lista */}
      {loading ? (
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <Icon name="spinner" className="animate-spin" /> Cargando banners...
        </div>
      ) : banners.length === 0 ? (
        <p className="text-gray-400 text-sm">No hay banners aún.</p>
      ) : (
        <div className="grid gap-3">
          {banners.map((b) => (
            <div key={b.id}
              className="bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-4 p-4 items-start sm:items-center"
            >
              <img src={b.imagen_url} alt={b.titulo}
                className="w-full sm:w-40 h-32 sm:h-24 object-cover rounded-lg shrink-0" />

              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-700 truncate">{b.titulo}</p>
                {b.subtitulo && (
                  <p className="text-sm text-gray-400 truncate">{b.subtitulo}</p>
                )}
                <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium ${
                  b.activo ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                }`}>
                  {b.activo ? "Activo" : "Inactivo"}
                </span>
              </div>

              {/* Botones — labels en móvil, solo íconos en desktop */}
              <div className="flex gap-2 shrink-0 w-full sm:w-auto">
                <button onClick={() => handleEdit(b)} title="Editar"
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1 p-2 rounded-lg border hover:bg-blue-50 transition">
                  <Icon name="edit" size={16} className="text-blue-400" />
                  <span className="sm:hidden text-blue-400 text-xs font-medium">Editar</span>
                </button>
                <button onClick={() => handleToggle(b.id, b.activo)}
                  title={b.activo ? "Desactivar" : "Activar"}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1 p-2 rounded-lg border hover:bg-gray-50 transition">
                  <Icon name={b.activo ? "eyeOff" : "eye"} size={16} className="text-gray-500" />
                  <span className="sm:hidden text-gray-500 text-xs font-medium">
                    {b.activo ? "Desactivar" : "Activar"}
                  </span>
                </button>
                <button onClick={() => handleDelete(b.id, b.imagen_url)} title="Eliminar"
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1 p-2 rounded-lg border hover:bg-red-50 transition">
                  <Icon name="delete" size={16} className="text-red-400" />
                  <span className="sm:hidden text-red-400 text-xs font-medium">Eliminar</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Editar */}
      {editingBanner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
            <h2 className="font-bold text-lg text-gray-700">Editar banner</h2>

            <div
              onClick={() => editInputRef.current?.click()}
              className="border-2 border-dashed border-gray-200 hover:border-[var(--color-turquoise)] rounded-xl cursor-pointer overflow-hidden h-40 flex items-center justify-center transition"
            >
              {editPreviewUrl ? (
                <img src={editPreviewUrl} className="w-full h-full object-cover" alt="preview" />
              ) : (
                <p className="text-sm text-gray-400">Clic para cambiar imagen</p>
              )}
            </div>

            {editFile && (
              <button onClick={() => { setEditFile(null); setEditPreviewUrl(editingBanner.imagen_url); }}
                className="text-xs text-red-400 hover:text-red-600 transition">
                × Restaurar imagen original
              </button>
            )}

            <input ref={editInputRef} type="file" accept="image/jpeg,image/png,image/webp"
              className="hidden" onChange={(e) => e.target.files?.[0] && handleEditFile(e.target.files[0])} />

            <input type="text" placeholder="Título *" value={editForm.titulo}
              onChange={(e) => setEditForm((p) => ({ ...p, titulo: e.target.value }))}
              className="w-full border rounded-xl p-3 text-sm outline-none focus:border-[var(--color-turquoise)] focus:ring-1 focus:ring-[var(--color-turquoise)]" />
            <input type="text" placeholder="Subtítulo (opcional)" value={editForm.subtitulo}
              onChange={(e) => setEditForm((p) => ({ ...p, subtitulo: e.target.value }))}
              className="w-full border rounded-xl p-3 text-sm outline-none focus:border-[var(--color-turquoise)] focus:ring-1 focus:ring-[var(--color-turquoise)]" />

            <div className="flex gap-3 pt-1">
              <button onClick={() => setEditingBanner(null)}
                className="flex-1 border rounded-xl py-2.5 text-sm font-semibold text-gray-500 hover:bg-gray-50 transition">
                Cancelar
              </button>
              <button onClick={handleEditSubmit}
                disabled={editUploading || !editForm.titulo.trim()}
                className="flex-1 flex items-center justify-center gap-2 bg-[var(--color-turquoise)] text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-[var(--color-coral)] transition disabled:opacity-50 disabled:cursor-not-allowed">
                <Icon name={editUploading ? "spinner" : "save"} className={editUploading ? "animate-spin" : ""} />
                {editUploading ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmOpen}
        title="Eliminar banner"
        message="¿Estás seguro? Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}