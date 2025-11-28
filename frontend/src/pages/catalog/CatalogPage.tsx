import { useEffect, useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { ProductCard } from "@/components/ProductCard";
import {
  getActiveProducts,
  getActiveProductsByCategory,
} from "@/services/publicProductService";
import { getPublicCategories } from "@/services/publicCategoryService";
import { Producto, Categoria } from "@/types";
import { categoryImages } from "@/utils/categoryImages";
import { CategoryCard } from "@/components/CategoryCard";
import { useCart } from "@/context/CartContext"; // 👈 importar el contexto

export default function CatalogPage() {
  const { idCategoria } = useParams();

  const [products, setProducts] = useState<Producto[]>([]);
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);

  const [orderBy, setOrderBy] = useState<"nombre" | "precio">("nombre");
  const [orderDir, setOrderDir] = useState<"asc" | "desc">("asc");

  // 👉 usar el contexto global del carrito
  const { addToCart } = useCart();

  // 👉 paginación
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12; // productos por página

  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      try {
        let data: Producto[] = [];
        if (idCategoria) {
          data = await getActiveProductsByCategory(Number(idCategoria));
        } else {
          data = await getActiveProducts();
        }
        setProducts(data);

        const cats: Categoria[] = await getPublicCategories();
        setCategories(cats);
      } catch (err) {
        console.error(err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [idCategoria]);

  const sortedProducts = useMemo(() => {
    const arr = [...products];
    arr.sort((a, b) => {
      let cmp =
        orderBy === "precio"
          ? a.precio - b.precio
          : a.nombre.localeCompare(b.nombre);
      return orderDir === "asc" ? cmp : -cmp;
    });
    return arr;
  }, [products, orderBy, orderDir]);

  // 👉 productos paginados
  const totalPages = Math.ceil(sortedProducts.length / pageSize);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return sortedProducts.slice(start, end);
  }, [sortedProducts, currentPage]);

  if (loading) return <p className="p-6">Cargando productos...</p>;

  const categoriaNombre =
    idCategoria && categories.find((c) => c.id === Number(idCategoria))?.nombre;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6 text-charcoal bg-gray-200 p-4 rounded-lg">
        {idCategoria
          ? `${categoriaNombre ?? idCategoria}`
          : "Catálogo"}
      </h1>

      {/* Categorías como navegación */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 mb-8">
        {categories.map((c) => (
          <CategoryCard
            key={c.id}
            title={c.nombre}
            imagen={categoryImages[c.id] || "/assets/categorias/DefaultCategoria.png"}
            link={`/catalogo/${c.id}`}
          />
        ))}
      </div>

      {/* Controles de orden */}
      <div className="flex gap-4 mb-6">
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

      {paginatedProducts.length === 0 ? (
        <p>No se encontraron productos.</p>
      ) : (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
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

      {/* Controles de paginación */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
            className="px-3 py-2 border rounded disabled:opacity-50"
          >
            ← Anterior
          </button>

          {/* Números de página */}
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
    </div>
  );
}
