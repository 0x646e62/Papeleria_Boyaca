// src/components/CategoryCard.tsx
import { Link } from "react-router-dom";

export function CategoryCard({
  title,
  image,
  link,
}: {
  title: string;
  image: string;
  link: string;
}) {
  return (
    <Link to={link} className="group block">
      <div className="bg-whitepure border border-gray-200 rounded-xl overflow-hidden shadow-sm group-hover:shadow-md transition-shadow">
        <div className="aspect-square flex items-center justify-center bg-whitepure border-b border-gray-100">
          <img
            src={image || "/assets/categorias/default.jpg"}
            alt={`Categoría ${title}`}
            className="max-w-full max-h-full object-contain"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/assets/categorias/default.jpg";
            }}
          />
        </div>
        <div className="p-3">
          <h4 className="text-sm font-medium text-charcoal line-clamp-2">{title}</h4>
        </div>
      </div>
    </Link>
  );
}
