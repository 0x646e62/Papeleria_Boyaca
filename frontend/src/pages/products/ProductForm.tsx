import { useState, useEffect, useRef } from "react";
import { Icon } from "../../ui/icons";
import { getCategories } from "@/services/categoryService";
import { Producto } from "@/types";
import toast from "react-hot-toast";

export type ProductFormValues = Omit<Producto, "id" | "fechaCreacion">;

export function ProductForm({
  onSubmit,
  defaultValues,
}: {
  onSubmit: (data: ProductFormValues, imageFile?: File) => void;
  defaultValues?: Partial<ProductFormValues> | null;
}) {
  const [form, setForm] = useState<ProductFormValues>({
    nombre: defaultValues?.nombre ?? "",
    descripcion: defaultValues?.descripcion ?? "",
    precio: defaultValues?.precio ?? 0,
    stock: defaultValues?.stock ?? 0,
    imagenUrl: defaultValues?.imagenUrl ?? "",
    idCategoria: defaultValues?.idCategoria ?? 0,
    activo: defaultValues?.activo ?? true,
  });

  const [categories, setCategories] = useState<{ id: number; nombre: string }[]>([]);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState(defaultValues?.imagenUrl ?? "");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => toast.error("Error al cargar categorías ❌"));
  }, []);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Solo se permiten imágenes ❌");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("La imagen no debe superar 5MB ❌");
      return;
    }
    setPreviewFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setForm((f) => ({ ...f, imagenUrl: "" })); // limpiar URL manual si se sube archivo
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Si hay archivo nuevo lo pasa, sino usa imagenUrl manual
    onSubmit(form, previewFile ?? undefined);
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 font-inter">

      {/* Nombre */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">Nombre del producto</label>
        <input type="text" value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none" required />
      </div>

      {/* Descripción */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">Descripción</label>
        <textarea value={form.descripcion}
          onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
          className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none resize-none" rows={3} />
      </div>

      {/* Precio y Stock en fila */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold mb-1 text-charcoal">Precio</label>
          <input type="number" value={form.precio}
            onChange={(e) => setForm({ ...form, precio: Number(e.target.value) })}
            className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none" required />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1 text-charcoal">Stock</label>
          <input type="number" value={form.stock ?? 0}
            onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
            className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none" required />
        </div>
      </div>

      {/* Imagen — drag & drop */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">Imagen del producto</label>

        {/* Zona drag & drop */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl cursor-pointer transition-all flex flex-col items-center justify-center gap-2 overflow-hidden
            ${dragging ? "border-turquoise bg-turquoise/5" : "border-gray-200 hover:border-turquoise"}
            ${previewUrl ? "h-48" : "h-32"}`}
        >
          {previewUrl ? (
            <img src={previewUrl} className="w-full h-full object-cover" alt="preview"
              onError={(e) => { (e.target as HTMLImageElement).src = "/assets/DefaultProducto.png"; }} />
          ) : (
            <>
              <Icon name="upload" size={28} className="text-gray-400" />
              <p className="text-sm text-gray-400 text-center px-4">Arrastra una imagen o haz clic para seleccionar</p>
              <p className="text-xs text-gray-300">JPG, PNG o WEBP · Máx 5MB</p>
            </>
          )}
        </div>

        {previewUrl && (
          <button type="button"
            onClick={() => { setPreviewFile(null); setPreviewUrl(""); setForm((f) => ({ ...f, imagenUrl: "" })); }}
            className="mt-1 text-xs text-red-400 hover:text-red-600 transition">
            × Quitar imagen
          </button>
        )}

        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp"
          className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />

        {/* URL manual como alternativa */}
        {!previewFile && (
          <div className="mt-3">
            <p className="text-xs text-gray-400 mb-1">O pega una URL de imagen:</p>
            <input type="text" value={form.imagenUrl ?? ""}
              onChange={(e) => { setForm({ ...form, imagenUrl: e.target.value }); setPreviewUrl(e.target.value); }}
              placeholder="https://..."
              className="w-full border rounded-xl p-3 text-sm focus:ring-2 focus:ring-turquoise outline-none" />
          </div>
        )}
      </div>

      {/* Categoría */}
      <div>
        <label className="block text-sm font-semibold mb-1 text-charcoal">Categoría</label>
        <select value={form.idCategoria ?? 0}
          onChange={(e) => setForm({ ...form, idCategoria: Number(e.target.value) })}
          className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-turquoise outline-none" required>
          <option value={0}>Seleccione una categoría</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </select>
      </div>

      {/* Activo */}
      <div className="flex items-center gap-2">
        <input type="checkbox" checked={form.activo ?? true}
          onChange={(e) => setForm({ ...form, activo: e.target.checked })}
          className="h-4 w-4 text-turquoise border-gray-300 rounded" />
        <label className="text-sm text-charcoal">Activo</label>
      </div>

      <button type="submit"
        className="bg-turquoise text-white py-2.5 px-4 rounded-xl hover:bg-coral transition flex items-center justify-center gap-2 font-semibold">
        <Icon name="save" /> Guardar producto
      </button>
    </form>
  );
}