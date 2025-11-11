import { useState, useEffect } from "react";

export function Navbar() {
  const [isLogged, setIsLogged] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLogged(!!token);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLogged(false);
    window.location.href = "/login";
  };

  return (
    <header className="w-full bg-white shadow-sm py-3 px-8 flex flex-col sm:flex-row items-center justify-between font-poppins relative">
      {/* Marca */}
      <h1 className="text-2xl font-bold text-turquoise tracking-tight">
        Papelería de Boyacá
      </h1>

      {/* Buscador centrado */}
      <div className="relative flex justify-center w-full sm:w-2/5 my-3 sm:my-0 mx-auto">
        <input
          type="text"
          placeholder="¿Qué estás buscando hoy?"
          className="w-full py-2 pl-4 pr-12 border border-gray-300 rounded-full text-sm focus:outline-none focus:border-turquoise"
        />
        <button className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-coral p-2 rounded-full hover:bg-[#ff5722] transition">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-4.35-4.35M10 18a8 8 0 100-16 8 8 0 000 16z"
            />
          </svg>
        </button>
      </div>

      {/* Íconos */}
      <div className="flex items-center gap-5 mt-2 sm:mt-0">
        {/* Catálogo (dropdown) */}
        <div className="relative">
          <button
            onClick={() => setShowCatalog(!showCatalog)}
            className="hover:text-turquoise transition text-charcoal"
            title="Catálogo"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 5h18M3 12h18M3 19h18"
              />
            </svg>
          </button>

          {showCatalog && (
            <div className="absolute right-0 mt-2 bg-white border border-gray-200 rounded-md shadow-lg w-40 z-50">
              <ul className="text-sm text-gray-700 font-inter">
                <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer">
                  Arte y Diseño
                </li>
                <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer">
                  Oficina
                </li>
                <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer">
                  Escolar
                </li>
                <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer">
                  Tecnología
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* Carrito */}
        <svg
          className="w-6 h-6 text-charcoal cursor-pointer hover:text-turquoise transition"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-label="Carrito"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M3 3h18l-1.68 8.39A4 4 0 0115.38 15H8.62a4 4 0 01-3.94-3.61L3 3z"
          />
        </svg>

        {/* Perfil solo si logueado */}
        {isLogged && (
          <div className="relative group">
            <svg
              className="w-6 h-6 text-charcoal cursor-pointer hover:text-turquoise transition"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-label="Perfil"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5.121 17.804A3 3 0 017 17h10a3 3 0 011.879.804M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <div className="absolute right-0 mt-2 bg-white border border-gray-200 rounded-md shadow-lg w-36 opacity-0 group-hover:opacity-100 transition-opacity">
              <ul className="text-sm text-gray-700 font-inter">
                <li className="px-4 py-2 hover:bg-gray-100 cursor-pointer">
                  Mi perfil
                </li>
                <li
                  onClick={handleLogout}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-coral font-medium"
                >
                  Cerrar sesión
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
