import { useEffect, useState } from "react";
import { CategoryCard } from "@/components/CategoryCard";
import { ProductCard } from "@/components/ProductCard";
import { PromoBanner } from "@/components/PromoBanner";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Categoria, Producto } from "@/types";
import { getActiveCategories } from "@/services/publicCategoryService";
import { getActiveProducts } from "@/services/publicProductService";
import { categoryImages } from "@/utils/categoryImages";
import { useCart } from "@/context/CartContext";
import CartSidebar from "@/components/CartSidebar";
import { Link } from "react-router-dom";

const MAX_FEATURED_PRODUCTS = 8;

const Home = () => {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [errorCategorias, setErrorCategorias] = useState(false);
  const [errorProductos, setErrorProductos] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const { addToCart } = useCart();

  useEffect(() => {
    getActiveCategories()
      .then(setCategorias)
      .catch(() => setErrorCategorias(true));
  }, []);

  useEffect(() => {
    getActiveProducts()
      .then(setProductos)
      .catch(() => setErrorProductos(true));
  }, []);

  return (
    <main className="flex-1">

      {/* BANNER */}
      <section className="py-4">
        <div className="container mx-auto px-4">
          <PromoBanner />
        </div>
      </section>

      <Separator />

      {/* CATEGORÍAS */}
      <section className="py-8 md:py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold mb-6 text-foreground">
            Categorías principales
          </h2>

          {errorCategorias ? (
            <p className="text-red-500">No se pudieron cargar las categorías.</p>
          ) : categorias.length === 0 ? (
            <p className="text-muted-foreground">Cargando categorías...</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
              {categorias.map((cat) => (
                <CategoryCard
                  key={cat.id}
                  title={cat.nombre}
                  imagen={categoryImages[cat.id] || "https://via.placeholder.com/400"}
                  link={`/catalogo/${cat.id}`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <Separator />

      {/* PRODUCTOS DESTACADOS */}
      <section className="py-8 md:py-12 bg-muted/40">
        <div className="container mx-auto px-4">

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              Productos destacados
            </h2>
            <Link to="/catalogo">
              <Button variant="outline" className="border-primary w-full sm:w-auto">
                Ver catálogo completo
              </Button>
            </Link>
          </div>

          {errorProductos ? (
            <p className="text-red-500">No se pudieron cargar los productos.</p>
          ) : productos.length === 0 ? (
            <p className="text-muted-foreground">Cargando productos...</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {productos.slice(0, MAX_FEATURED_PRODUCTS).map((p) => (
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
        </div>
      </section>

      <CartSidebar open={cartOpen} onClose={() => setCartOpen(false)} />
    </main>
  );
};

export default Home;