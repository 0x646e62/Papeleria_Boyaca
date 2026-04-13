import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { getCategories } from "@/services/categoryService";
import { Categoria } from "@/types";

export function CatalogMegaMenu({ trigger }: { trigger?: JSX.Element }) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    getCategories()
      .then((data) => setCategorias(data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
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
          w-[600px]
          p-6
          grid
          grid-cols-2
          gap-6
          bg-whitepure
          shadow-xl
          border
          border-softgray
          rounded-xl
          max-h-[70vh]
          overflow-y-auto
        "
      >
        {loading ? (
          <p className="text-sm text-muted-foreground">Cargando categorías...</p>
        ) : error ? (
          <p className="text-sm text-red-500">No se pudieron cargar las categorías.</p>
        ) : categorias.length === 0 ? (
          <p className="text-sm text-muted-foreground">No hay categorías disponibles.</p>
        ) : (
          categorias.map((cat) => (
            <Link
              key={cat.id}
              to={`/catalogo/${cat.id}`}
              className="
                block
                font-semibold
                text-charcoal
                text-base
                capitalize
                hover:text-turquoise
                transition-colors
              "
            >
              {cat.nombre}
            </Link>
          ))
        )}
      </PopoverContent>
    </Popover>
  );
}
