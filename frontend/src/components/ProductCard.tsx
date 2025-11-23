import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Producto } from "@/types";

interface ProductCardProps extends Pick<Producto, "id" | "nombre" | "precio" | "imagen"> {
  onAddToCart?: () => void;
}

export const ProductCard = ({ id, nombre, precio, imagen, onAddToCart }: ProductCardProps) => {
  const formattedPrice = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  }).format(precio);

  const handleClick = () => {
    if (onAddToCart) {
      onAddToCart();
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="aspect-square overflow-hidden bg-muted">
        <img
          src={imagen || "https://via.placeholder.com/400"}
          alt={`Imagen de ${nombre}`}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="p-4 space-y-3">
        <h3 className="font-medium text-sm text-foreground line-clamp-2 min-h-[2.5rem]">
          {nombre}
        </h3>
        <p className="text-primary font-bold text-lg">{formattedPrice}</p>
        <Button
          onClick={handleClick}
          disabled={!onAddToCart}
          className="w-full bg-primary hover:bg-primary/90"
        >
          Agregar al carrito
        </Button>
      </div>
    </Card>
  );
};
