import { useEffect, useState } from "react";
import { Card } from "./ui/card";
import { getActiveBanners, Banner } from "@/services/bannerService";
import { ChevronLeft, ChevronRight } from "lucide-react";

const FALLBACK: Banner = {
  id: 0,
  titulo: "Bienvenido a Papelería Boyacá",
  subtitulo: "Productos escolares, de oficina y más.",
  imagen_url:
    "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200",
  activo: true,
  orden: 0,
};

export const PromoBanner = () => {
  const [banners, setBanners] = useState<Banner[]>([FALLBACK]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    getActiveBanners()
      .then((data) => setBanners(data.length > 0 ? data : [FALLBACK]))
      .catch(() => setBanners([FALLBACK]));
  }, []);

  // Auto-rotar cada 4s — se pausa si solo hay 1
  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % banners.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [banners]);

  const prev = () =>
    setCurrent((p) => (p - 1 + banners.length) % banners.length);
  const next = () => setCurrent((p) => (p + 1) % banners.length);

  const banner = banners[current];

  return (
    <Card className="overflow-hidden">
      <div className="relative h-45 sm:h-56 md:h-64 lg:h-72 w-full bg-gray-900">
        <img
          src={banner.imagen_url}
          alt={banner.titulo}
          className="w-full h-full object-cover transition-opacity duration-500" 
        />

        {/* Overlay con texto */}
        <div className="absolute inset-0 bg-black/30 flex flex-col items-start justify-end px-8 pb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-white drop-shadow">
            {banner.titulo}
          </h2>
          {banner.subtitulo && (
            <p className="text-white/80 mt-1 text-sm sm:text-base drop-shadow">
              {banner.subtitulo}
            </p>
          )}
        </div>

        {/* Flechas — solo si hay más de 1 banner */}
        {banners.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full transition"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              onClick={next}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full transition"
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}

        {/* Dots */}
        {banners.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
            {banners.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === current ? "bg-white scale-125" : "bg-white/50"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};
