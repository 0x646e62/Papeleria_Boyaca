import { useEffect, useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { ProductCard } from "@/components/ProductCard";
import { getActiveProducts, getActiveProductsByCategory } from "@/services/publicProductService";
import { getPublicCategories } from "@/services/publicCategoryService";
import { Producto, Categoria } from "@/types";
import { categoryImages } from "@/utils/categoryImages";
import { CategoryCard } from "@/components/CategoryCard";

export default function CatalogPage() {
  const { idCategoria } = useParams();

  const [products, setProducts] = useState<Producto[]>([]);
  const [categories, setCategories] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);

  const [orderBy, setOrderBy] = useState<"nombre" | "precio">("nombre");
  const [orderDir, setOrderDir] = useState<"asc" | "desc">("asc");

  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      try {
        let data: Producto[] = [];
        if (idCategoria) {
          // 🔹 traer productos activos de la categoría
          data = await getActiveProductsByCategory(Number(idCategoria));
        } else {
          // 🔹 traer todos los productos activos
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

  if (loading) return <p className="p-6">Cargando productos...</p>;

  const categoriaNombre =
    idCategoria && categories.find((c) => c.id === Number(idCategoria))?.nombre;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">
        {idCategoria
          ? `Productos de la categoría ${categoriaNombre ?? idCategoria}`
          : "Catálogo"}
      </h1>

      {/* Mostrar categorías arriba como navegación */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 mb-8">
        {categories.map((c) => (
          <CategoryCard
            key={c.id}
            title={c.nombre}
            image={categoryImages[c.id] || "https://via.placeholder.com/400"}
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

      {sortedProducts.length === 0 ? (
        <p>No se encontraron productos.</p>
      ) : (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {sortedProducts.map((p) => (
            <ProductCard
              key={p.id}
              id={p.id}
              nombre={p.nombre}
              precio={p.precio}
              imagen={p.imagen}
            />
          ))}
        </div>
      )}
    </div>
  );
}
