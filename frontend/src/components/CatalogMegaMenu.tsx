import { useEffect, useState } from "react";

import { Link } from "react-router-dom";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

interface Categoria {
  id: number;
  nombre: string;
  subcategorias?: string[];
}

export function CatalogMegaMenu({ trigger }: { trigger?: JSX.Element }) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [error, setError] = useState(false);
  const API = import.meta.env.VITE_API_URL; // URL base de la API

  useEffect(() => {
    fetch(`${API}/api/categorias`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setCategorias(data);
        } else {
          setCategorias([]);
          setError(true);
        }
      })
      .catch((err) => {
        console.error("Error cargando categorías:", err);
        setError(true);
      });
  }, []);

  return (
    <Popover>
      <PopoverTrigger asChild>
        {trigger || (
          <button className="px-4 py-2 rounded-lg bg-charcoal text-whitepure">
            Catálogo
          </button>
        )}
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="
          w-[900px] 
          p-8 
          grid 
          grid-cols-3 
          gap-8 
          bg-whitepure 
          shadow-xl 
          border 
          border-softgray
          rounded-xl
          max-h-[70vh]
          overflow-y-auto
        "
      >
        {error ? (
          <p className="text-sm text-red-500">
            No se pudieron cargar las categorías.
          </p>
        ) : categorias.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Cargando categorías...
          </p>
        ) : (
          categorias.map((cat) => (
            <div key={cat.id} className="space-y-2">
              {/* Nombre categoría */}
              <h4 className="font-bold text-charcoal text-lg mb-3 capitalize">
                {cat.nombre}
              </h4>

              {/* Subcategorías */}
              {cat.subcategorias && cat.subcategorias.length > 0 ? (
                <ul className="space-y-1">
                  {cat.subcategorias.map((sub, i) => (
                    <li key={i}>
                      <Link
                        to={`/catalogo/${cat.id}?sub=${sub}`}
                        className="
                          text-sm 
                          text-darkgray 
                          hover:text-turquoise 
                          transition-colors
                        "
                      >
                        {sub}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <Link
                  to={`/catalogo/${cat.id}`}
                  className="
                    text-sm 
                    text-muted-foreground 
                    hover:text-turquoise 
                    transition-colors
                  "
                >
                  Ver productos →
                </Link>
              )}
            </div>
          ))
        )}
      </PopoverContent>
    </Popover>
  );
}
