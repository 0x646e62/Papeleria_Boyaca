// src/pages/products/ProductsList.tsx
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { Icon } from "../../ui/icons";
import { getProducts, deleteProduct } from "../../services/productService";
import { getCategories } from "@/services/categoryService";
import { Producto, Categoria } from "@/types";

export default function ProductsList() {
  const [products, setProducts] = useState<Producto[]>([]);
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);

  // Controles de UI
  const [search, setSearch] = useState("");
  const [orderBy, setOrderBy] = useState<"nombre" | "precio" | "stock" | "id">("id");
  const [orderDir, setOrderDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Estado para modal de imagen
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getProducts(), getCategories()])
      .then(([prods, cats]) => {
        setProducts(prods);
        setCategories(cats);
      })
      .catch(() => toast.error("Error al cargar productos y categorías ❌"))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = (id: number) => {
    toast((t) => (
      <div className="flex flex-col items-start">
        <p className="font-medium text-charcoal mb-2">¿Eliminar este producto?</p>
        <div className="flex gap-3">
          <button
            className="bg-turquoise text-white px-3 py-1 rounded hover:opacity-90"
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await deleteProduct(id);
                setProducts((prev) => prev.filter((p) => p.id !== id));
                toast.success("Producto eliminado 🗑️");
              } catch {
                toast.error("Error al eliminar ❌");
              }
            }}
          >
            Sí
          </button>
          <button
            onClick={() => toast.dismiss(t.id)}
            className="bg-gray-300 px-3 py-1 rounded hover:bg-gray-400"
          >
            Cancelar
          </button>
        </div>
      </div>
    ));
  };

  // Mapa de categorías para mostrar nombre
  const categoriaNombrePorId = useMemo(() => {
    const map = new Map<number, string>();
    categories.forEach((c) => map.set(c.id, c.nombre));
    return map;
  }, [categories]);

  // Filtro
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return products;
    return products.filter((p) => {
      const activoText = p.activo ? "activo" : "inactivo";
      const categoriaNombre = categoriaNombrePorId.get(p.idCategoria ?? 0)?.toLowerCase() ?? "";
      return (
        p.nombre.toLowerCase().includes(q) ||
        String(p.id).toLowerCase().includes(q) ||
        String(p.precio).toLowerCase().includes(q) ||
        String(p.stock ?? "").toLowerCase().includes(q) ||
        activoText.includes(q) ||
        categoriaNombre.includes(q)
      );
    });
  }, [products, search, categoriaNombrePorId]);

  // Orden
  const sorted = useMemo(() => {
    const arr = [...filtered];
    arr.sort((a, b) => {
      let fieldA: string;
      let fieldB: string;

      switch (orderBy) {
        case "precio":
          fieldA = String(a.precio);
          fieldB = String(b.precio);
          break;
        case "stock":
          fieldA = String(a.stock ?? 0);
          fieldB = String(b.stock ?? 0);
          break;
        case "id":
          fieldA = String(a.id);
          fieldB = String(b.id);
          break;
        default:
          fieldA = a.nombre;
          fieldB = b.nombre;
      }

      const cmp = fieldA.localeCompare(fieldB, undefined, { numeric: true });
      return orderDir === "asc" ? cmp : -cmp;
    });
    return arr;
  }, [filtered, orderBy, orderDir]);

  // Reset de página al cambiar filtros/orden
  useEffect(() => {
    setPage(1);
  }, [search, orderBy, orderDir]);

  // Paginación
  const totalPages = Math.ceil(sorted.length / pageSize) || 1;
  const paginated = useMemo(
    () => sorted.slice((page - 1) * pageSize, page * pageSize),
    [sorted, page, pageSize]
  );

  if (loading)
    return (
      <div className="flex justify-center items-center h-64 text-gray-500">
        <Icon name="spinner" className="animate-spin mr-2" /> Cargando productos...
      </div>
    );

  return (
    <div className="bg-whitepure rounded-2xl shadow-card p-6 font-inter">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-turquoise">Lista de productos</h1>
        {/* Page size selector */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Filas por página:</span>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="px-3 py-2 border rounded-lg"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
        <Link
          to="/admin/productos/nuevo"
          className="flex items-center gap-2 bg-turquoise text-white px-4 py-2 rounded-lg hover:bg-coral transition"
        >
          <Icon name="add" size={18} /> Nuevo producto
        </Link>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-4 mb-6">
        <input
          type="text"
          placeholder="Buscar por nombre, categoría, estado, ID, precio o stock…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 border rounded-lg flex-1"
        />

        <select
          value={orderBy}
          onChange={(e) =>
            setOrderBy(e.target.value as "nombre" | "precio" | "stock" | "id")
          }
          className="px-3 py-2 border rounded-lg"
        >
          <option value="nombre">Ordenar por nombre</option>
          <option value="precio">Ordenar por precio</option>
          <option value="stock">Ordenar por stock</option>
          <option value="id">Ordenar por código (ID)</option>
        </select>

        <button
          onClick={() => setOrderDir(orderDir === "asc" ? "desc" : "asc")}
          className="px-3 py-2 border rounded-lg bg-lightgray hover:bg-gray-300"
        >
          {orderDir === "asc" ? "Ascendente ↑" : "Descendente ↓"}
        </button>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-turquoise text-white">
            <tr>
              <th className="py-3 px-4 text-left">Código (ID)</th>
              <th className="py-3 px-4 text-left">Nombre</th>
              <th className="py-3 px-4 text-left">Precio</th>
              <th className="py-3 px-4 text-left">Stock</th>
              <th className="py-3 px-4 text-left">Imagen</th>
              <th className="py-3 px-4 text-left">Categoría</th>
              <th className="py-3 px-4 text-left">Estado</th>
              <th className="py-3 px-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-4 text-gray-500 italic">
                  No hay productos registrados.
                </td>
              </tr>
            ) : (
              paginated.map((p, idx) => {
                const categoriaNombre = categoriaNombrePorId.get(p.idCategoria ?? 0) ?? "-";
                return (
                  <tr
                    key={p.id}
                    className={`border-t transition ${
                      idx % 2 === 0 ? "bg-lightgray" : "bg-whitepure"
                    } hover:bg-lavender/20`}
                  >
                    <td className="py-3 px-4">{p.id}</td>
                    <td className="py-3 px-4 font-medium">{p.nombre}</td>
                    <td className="py-3 px-4">$ {p.precio.toFixed(2)}</td>
                    <td className="py-3 px-4">{p.stock ?? 0}</td>
                    <td className="py-3 px-4">
                      <img
                        src={p.imagenUrl || "/assets/DefaultProducto.png"}
                        alt={p.nombre}
                        className="h-12 w-12 object-cover rounded cursor-pointer"
                        onClick={() => setSelectedImage(p.imagenUrl || "")}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "/assets/DefaultProducto.png";
                        }}
                      />
                    </td>
                    <td className="py-3 px-4">{categoriaNombre}</td>
                    <td className="py-3 px-4">
                      {p.activo ? (
                        <span className="text-green-600 font-semibold">Activo</span>
                      ) : (
                        <span className="text-red-600 font-semibold">Inactivo</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex justify-center gap-3">
                        <Link
                          to={`/admin/productos/${p.id}/editar`}
                          className="flex items-center gap-1 px-3 py-1 rounded-md bg-turquoise text-white hover:bg-coral transition"
                        >
                          <Icon name="edit" size={16} /> Editar
                        </Link>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="flex items-center gap-1 px-3 py-1 rounded-md bg-coral text-white hover:bg-red-600 transition"
                        >
                          <Icon name="delete" size={16} /> Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      <div className="flex justify-center items-center gap-4 mt-6">
        <button
          disabled={page === 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          className="px-3 py-2 border rounded disabled:opacity-50"
        >
          <Icon name="chevronLeft" /> Anterior
        </button>

        <span className="text-charcoal">
          Página {page} de {totalPages}
        </span>

        <button
          disabled={page >= totalPages}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          className="px-3 py-2 border rounded disabled:opacity-50"
        >
          Siguiente <Icon name="chevronRight" />
        </button>
      </div>

      {/* Modal de imagen */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="bg-white p-4 rounded shadow-lg max-w-[90vw] max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedImage}
              alt="Vista ampliada"
              className="max-h-[80vh] max-w-[80vw] object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/assets/placeholder.png";
              }}
            />
            <div className="mt-4 flex justify-end">
              <button
                className="px-4 py-2 bg-turquoise text-white rounded hover:bg-coral transition"
                onClick={() => setSelectedImage(null)}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
