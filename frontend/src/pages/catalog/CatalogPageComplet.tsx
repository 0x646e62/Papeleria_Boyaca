import { useEffect, useState, useMemo } from "react";
import { ProductCard } from "@/components/ProductCard";
import { getActiveProducts } from "@/services/publicProductService";
import { getPublicCategories } from "@/services/publicCategoryService";
import { Producto, Categoria } from "@/types";
import { useCart } from "@/context/CartContext";

export default function CatalogPageComplet() {
  const [products, setProducts] = useState<Producto[]>([]);
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);

  const [orderBy, setOrderBy] = useState<"nombre" | "precio">("nombre");
  const [orderDir, setOrderDir] = useState<"asc" | "desc">("asc");

  const { addToCart } = useCart();

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;

  // filtros
  const [minPrice, setMinPrice] = useState<number | "">("");
  const [maxPrice, setMaxPrice] = useState<number | "">("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      try {
        const data = await getActiveProducts();
        setProducts(data);

        const cats = await getPublicCategories();
        setCategories(cats);
      } catch (err) {
        console.error(err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const priceOk =
        (minPrice === "" || p.precio >= Number(minPrice)) &&
        (maxPrice === "" || p.precio <= Number(maxPrice));
      const categoryOk =
        selectedCategory === null || p.idCategoria === selectedCategory;
      return priceOk && categoryOk;
    });
  }, [products, minPrice, maxPrice, selectedCategory]);

  const sortedProducts = useMemo(() => {
    const arr = [...filteredProducts];
    arr.sort((a, b) => {
      let cmp =
        orderBy === "precio"
          ? a.precio - b.precio
          : a.nombre.localeCompare(b.nombre);
      return orderDir === "asc" ? cmp : -cmp;
    });
    return arr;
  }, [filteredProducts, orderBy, orderDir]);

  const totalPages = Math.ceil(sortedProducts.length / pageSize);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return sortedProducts.slice(start, end);
  }, [sortedProducts, currentPage]);

  if (loading) return <p className="p-6">Cargando productos...</p>;

  return (
    <div className="flex flex-col md:flex-row gap-6">
      {/* Sidebar */}
      <aside className="md:w-64 bg-gray-100 p-4 rounded-lg">
        <h2 className="font-bold mb-2">Categorías</h2>
        <div className="space-y-2">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(c.id)}
              className={`w-full text-left px-3 py-2 rounded ${
                selectedCategory === c.id
                  ? "bg-turquoise text-white"
                  : "bg-white hover:bg-gray-200"
              }`}
            >
              {c.nombre}
            </button>
          ))}
          <button
            onClick={() => setSelectedCategory(null)}
            className="w-full text-left px-3 py-2 rounded bg-lightgray hover:bg-gray-300"
          >
            Todas
          </button>
        </div>

        <h2 className="font-bold mt-4 mb-2">Filtros de precio</h2>
        <input
          type="number"
          placeholder="Mínimo"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value ? Number(e.target.value) : "")}
          className="w-full border rounded px-2 py-1 mb-2"
        />
        <input
          type="number"
          placeholder="Máximo"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : "")}
          className="w-full border rounded px-2 py-1 mb-2"
        />
        <div className="flex gap-2">
          <button
            onClick={() => {
              setMinPrice("");
              setMaxPrice("");
              setSelectedCategory(null);
            }}
            className="flex-1 bg-gray-300 px-3 py-1 rounded"
          >
            Limpiar
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1">
        <h1 className="text-2xl font-bold mb-6 text-charcoal bg-gray-200 p-4 rounded-lg">
          Catálogo completo
        </h1>

        {/* Controles de orden */}
        <div className="flex flex-wrap gap-4 mb-6">
          <select
            value={orderBy}
            onChange={(e) => setOrderBy(e.target.value as "nombre" | "precio")}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="nombre">Ordenar por nombre</option>
            <option value="precio">Ordenar por precio</option>
          </select>

          <button
            onClick={() => setOrderDir(orderDir === "asc" ? "desc" : "asc")}
            className="px-3 py-2 border rounded-lg bg-lightgray hover:bg-gray-300"
          >
            {orderDir === "asc" ? "Ascendente ↑" : "Descendente ↓"}
          </button>
        </div>

        {/* Productos */}
        {paginatedProducts.length === 0 ? (
          <p>No se encontraron productos.</p>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pr-4">
            {paginatedProducts.map((p) => (
              <ProductCard
                key={p.id}
                id={p.id}
                nombre={p.nombre}
                precio={p.precio}
                imagenUrl={p.imagenUrl}
                onAddToCart={() => addToCart(p)}
              />
            ))}
          </div>
        )}

        {/* Paginación */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-6 flex-wrap pb-4">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="px-3 py-2 border rounded disabled:opacity-50"
            >
              ← Anterior
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-3 py-2 border rounded ${
                  currentPage === page
                    ? "bg-turquoise text-white font-bold"
                    : "bg-white hover:bg-gray-100"
                }`}
              >
                {page}
              </button>
            ))}

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="px-3 py-2 border rounded disabled:opacity-50"
            >
              Siguiente →
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
