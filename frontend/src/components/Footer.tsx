export function Footer() {
  return (
    <footer className="w-full bg-charcoal text-whitepure font-inter py-6">
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-center md:text-left items-start">
        {/* Columna izquierda */}
        <div className="text-center sm:text-left space-y-1">
          <h2 className="font-poppins font-semibold text-lg">
            Papelería de Boyacá
          </h2>
          <p className="text-whitepure opacity-90">
            Más de 20 años contigo
          </p>
        </div>

        {/* Columna central */}
        <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-1">
          <a href="#" className="hover:text-turquoise transition">Home</a>
          <a href="#" className="hover:text-turquoise transition">Catálogo</a>
          <a href="#" className="hover:text-turquoise transition">Categorías</a>
          <a href="#" className="hover:text-turquoise transition">Contacto</a>
        </div>

        {/* Columna derecha */}
        <div className="text-center sm:text-right space-y-1 opacity-90">
          <p>
            <span className="font-semibold">Dirección:</span> Carrera 11# 19-86 Centro, Tunja, Boyacá
          </p>
          <p>
            <span className="font-semibold">Teléfono:</span> 312 5231616
          </p>
          <p>
            <span className="font-semibold">Correo:</span>{" "}
            <a
              href="mailto:contacto@papeleriaboyaca.com"
              className="hover:text-turquoise transition"
            >
              contacto@papeleriaboyaca.com
            </a>
          </p>
        </div>
      </div>

      {/* Línea inferior */}
      <div className="mt-6 border-t border-gray-700 pt-3 text-center text-xs opacity-80">
        © {new Date().getFullYear()} Papelería de Boyacá. Todos los derechos reservados.
      </div>
    </footer>
  );
}
