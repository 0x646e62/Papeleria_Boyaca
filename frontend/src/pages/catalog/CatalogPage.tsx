import { useEffect, useState, useMemo } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { ProductCard } from "@/components/ProductCard";
import { getActiveProducts } from "@/services/publicProductService";
import { getPublicCategories } from "@/services/publicCategoryService";
import { Producto, Categoria } from "@/types";
import { categoryImages } from "@/utils/categoryImages";
import { useCart } from "@/context/CartContext";
import CartSidebar from "@/components/CartSidebar";
import { Search, X } from "lucide-react";

const PAGE_SIZE = 12;

export default function CatalogPage() {
  const { idCategoria } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [products, setProducts] = useState<Producto[]>([]);
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(""); // ← estaba faltando
  const [fromHeader, setFromHeader] = useState(false);
  const [orderBy, setOrderBy] = useState<"nombre" | "precio">("nombre");
  const [orderDir, setOrderDir] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [cartOpen, setCartOpen] = useState(false);

  const { addToCart } = useCart();

  // Leer query del Header si viene
  useEffect(() => {
    if (location.state?.query) {
      setSearch(location.state.query);
      setFromHeader(true);
      window.history.replaceState({}, "");
    } else {
      setFromHeader(false);
    }
  }, [location.state]);

  useEffect(() => {
    window.scrollTo(0, 0);
 }, [idCategoria]);
  // Cargar productos y categorías
  useEffect(() => {
    setLoading(true);
    Promise.all([getActiveProducts(), getPublicCategories()])
      .then(([prods, cats]) => {
        setProducts(prods);
        setCategories(cats);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Reset página al cambiar filtros
  useEffect(() => {
    setCurrentPage(1);
  }, [search, idCategoria, orderBy, orderDir]);

  const categoriaActiva = idCategoria ? Number(idCategoria) : null;
  const categoriaNombre = categories.find(
    (c) => c.id === categoriaActiva,
  )?.nombre;

  const filtered = useMemo(() => {
    let result = products;
    if (categoriaActiva) {
      result = result.filter((p) => p.idCategoria === categoriaActiva);
    }
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.nombre.toLowerCase().includes(q) ||
          (p.descripcion ?? "").toLowerCase().includes(q),
      );
    }
    return result;
  }, [products, categoriaActiva, search]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    arr.sort((a, b) => {
      const cmp =
        orderBy === "precio"
          ? a.precio - b.precio
          : a.nombre.localeCompare(b.nombre);
      return orderDir === "asc" ? cmp : -cmp;
    });
    return arr;
  }, [filtered, orderBy, orderDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return sorted.slice(start, start + PAGE_SIZE);
  }, [sorted, currentPage]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex gap-6">
        {/* SIDEBAR IZQUIERDO */}
        <aside className="hidden md:flex flex-col w-56 shrink-0 gap-2">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1">
            Categorías
          </h2>
          <button
            onClick={() => navigate("/catalogo")}
            className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition ${
              !categoriaActiva
                ? "bg-[var(--color-turquoise)] text-white"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            Todas las categorías
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => navigate(`/catalogo/${c.id}`)}
              className={`flex items-center gap-2 text-left px-3 py-2 rounded-lg text-sm font-medium transition ${
                categoriaActiva === c.id
                  ? "bg-[var(--color-turquoise)] text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <img
                src={
                  categoryImages[c.id] ||
                  "/assets/categorias/DefaultCategoria.png"
                }
                alt={c.nombre}
                className="w-6 h-6 object-cover rounded"
              />
              {c.nombre}
            </button>
          ))}
        </aside>

        {/* CONTENIDO DERECHO */}
        <div className="flex-1 min-w-0 space-y-5">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h1 className="text-xl font-bold text-gray-800">
              {search.trim()
                ? `Resultados para "${search}"`
                : (categoriaNombre ?? "Todos los productos")}
            </h1>
            <span className="text-sm text-gray-400">
              {sorted.length} producto{sorted.length !== 1 ? "s" : ""}
            </span>
          </div>

          {/* Barra de búsqueda — solo si NO viene del Header */}
          {!fromHeader && (
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Buscar productos..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-9 py-2.5 border rounded-xl text-sm outline-none focus:border-[var(--color-turquoise)] focus:ring-1 focus:ring-[var(--color-turquoise)]"
              />
              {search && (
                <button
                  onClick={() => {
                    setSearch("");
                    setFromHeader(false);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          )}

          {/* Controles de orden */}
          <div className="flex gap-3">
            <select
              value={orderBy}
              onChange={(e) =>
                setOrderBy(e.target.value as "nombre" | "precio")
              }
              className="px-3 py-2 border rounded-lg text-sm outline-none focus:border-[var(--color-turquoise)]"
            >
              <option value="nombre">Nombre</option>
              <option value="precio">Precio</option>
            </select>
            <button
              onClick={() => setOrderDir(orderDir === "asc" ? "desc" : "asc")}
              className="px-3 py-2 border rounded-lg text-sm bg-gray-50 hover:bg-gray-100 transition"
            >
              {orderDir === "asc" ? "Ascendente ↑" : "Descendente ↓"}
            </button>
          </div>

          {/* Grid de productos */}
          {loading ? (
            <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
              Cargando productos...
            </div>
          ) : paginated.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-gray-400 gap-2">
              <Search size={32} className="text-gray-300" />
              <p className="text-sm">No se encontraron productos.</p>
              {search && (
                <button
                  onClick={() => {
                    setSearch("");
                    setFromHeader(false);
                  }}
                  className="text-xs text-[var(--color-turquoise)] hover:underline"
                >
                  Limpiar búsqueda
                </button>
              )}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {paginated.map((p) => (
                <ProductCard
                  key={p.id}
                  id={p.id}
                  nombre={p.nombre}
                  precio={p.precio}
                  imagenUrl={p.imagenUrl}
                  onAddToCart={() => {
                    addToCart(p);
                    setCartOpen(true);
                  }}
                />
              ))}
            </div>
          )}

          {/* Paginación */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 pt-4">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="px-4 py-2 border rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50 transition"
              >
                ← Anterior
              </button>
              <span className="text-sm text-gray-500">
                Página {currentPage} de {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="px-4 py-2 border rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50 transition"
              >
                Siguiente →
              </button>
            </div>
          )}
        </div>
      </div>

      <CartSidebar open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
