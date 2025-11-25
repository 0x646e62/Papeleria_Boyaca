import { Link, useNavigate } from "react-router-dom";
import { Search, Menu, ShoppingCart } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { CatalogMegaMenu } from "@/components/CatalogMegaMenu";
import { UserMenu } from "@/components/Header/UserMenu";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import CartSidebar from "@/components/CartSidebar"; // 🔹 Importamos el sidebar

export const Header = () => {
  const { user } = useAuth() as any;
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false); // 🔹 Estado para abrir/cerrar sidebar

  const { items } = useCart();
  const cartCount = items.reduce((sum, i) => sum + i.cantidad, 0);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (query.trim()) {
      navigate("/catalogo", { state: { query: query.trim() } });
    }
  };

  return (
    <>
      <header className="bg-whitepure border-b sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">

            {/* LOGO */}
            <Link to="/" className="flex-shrink-0">
              <h1 className="text-2xl font-bold text-turquoise normal-case">
                Papelería Boyacá
              </h1>
            </Link>

            {/* SEARCH BAR */}
            <form
              onSubmit={handleSearch}
              className="flex-1 max-w-2xl relative hidden md:block"
            >
              <Input
                type="search"
                placeholder="¿Qué estás buscando hoy?"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-4 pr-12 h-12 rounded-full border-charcoal/20 focus-visible:ring-turquoise"
              />
              <Button
                type="submit"
                size="icon"
                className="absolute right-1 top-1 rounded-full bg-coral hover:bg-turquoise/90 text-whitepure"
              >
                <Search className="h-5 w-5" />
              </Button>
            </form>

            {/* MENÚS Y ACCIONES */}
            <div className="flex items-center gap-2">
              {/* CATÁLOGO */}
              <CatalogMegaMenu
                trigger={
                  <Button className="flex items-center gap-2 bg-charcoal hover:bg-charcoal/90 text-whitepure px-4 py-2 rounded-lg">
                    <Menu className="h-5 w-5" />
                    <span className="hidden sm:inline">Catálogo</span>
                  </Button>
                }
              />

              {/* CARRITO: Solo si es cliente */}
              {user?.role !== "ADMIN" && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setCartOpen(true)} // 🔹 abre el sidebar
                  className="rounded-full bg-charcoal hover:bg-charcoal/90 text-whitepure h-12 w-12 relative"
                >
                  <ShoppingCart className="h-6 w-6" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-coral text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Button>
              )}

              {/* USER MENU */}
              <UserMenu />
            </div>
          </div>
        </div>
      </header>

      {/* 🔹 Sidebar del carrito */}
      <CartSidebar open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
};
