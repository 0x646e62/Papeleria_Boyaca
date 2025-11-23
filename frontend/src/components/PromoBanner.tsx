import { Card } from "./ui/card";


export const PromoBanner = () => {
  return (
    <Card className="overflow-hidden">
      <div className="relative h-56 w-full">
        <img
          src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200"
          alt="Promoción Papelería Boyacá"
          className="w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-black/40 flex flex-col items-start justify-center px-8">
          <h2 className="text-3xl font-bold text-white">
            Bienvenido a Papelería Boyacá
          </h2>
          <p className="text-white/80">
            Productos escolares, de oficina y más.
          </p>
        </div>
      </div>
    </Card>
  );
};
