import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Producto } from "@/types";

interface ProductCardProps extends Pick<Producto, "id" | "nombre" | "precio" | "imagenUrl"> {
  onAddToCart?: () => void;
}

export const ProductCard = ({ nombre, precio, imagenUrl, onAddToCart }: ProductCardProps) => {
  const formattedPrice = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  }).format(precio);

  return (
    <Card
      className="bg-whitepure border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      {/* Imagen en fondo blanco con borde sutil */}
      <div className="aspect-square flex items-center justify-center bg-whitepure border-b border-gray-100">
        <img
          src={imagenUrl || "/assets/DefaultProducto.png"}
          alt={`Imagen de ${nombre}`}
          className="max-w-full max-h-full object-contain"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "/assets/DefaultProducto.png";
          }}
        />
      </div>

      {/* Info */}
      <div className="p-4 space-y-3">
        <h3 className="font-medium text-sm text-charcoal line-clamp-2 min-h-[2.5rem]">
          {nombre}
        </h3>
        <p className="text-coral font-bold text-lg">{formattedPrice}</p>
        <Button
          onClick={onAddToCart}
          disabled={!onAddToCart}
          className="w-full bg-turquoise hover:bg-coral text-white font-semibold"
        >
          Agregar al carrito
        </Button>
      </div>
    </Card>
  );
};
