// src/components/Footer/Footer.tsx
import { Link } from "react-router-dom";

export const Footer = () => {
  return (
    <footer className="bg-charcoal text-whitepure mt-auto">
      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">

          {/* Logo + descripción */}
          <div>
            <h3 className="font-bold text-xl mb-4 text-turquoise">Papelería Boyacá</h3>
            <p className="text-sm text-whitepure/70 leading-relaxed">
              Más de 25 años acompañando a estudiantes, empresas y profesionales en Boyacá.
            </p>
          </div>

          {/* Navegación */}
          <div>
            <h4 className="font-semibold mb-4 text-turquoise">Explorar</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/catalogo" className="text-whitepure/70 hover:text-whitepure transition">
                  Catálogo
                </Link>
              </li>
              <li>
                <Link to="/nosotros" className="text-whitepure/70 hover:text-whitepure transition">
                  Nosotros
                </Link>
              </li>
              <li>
                <Link to="/contacto" className="text-whitepure/70 hover:text-whitepure transition">
                  Contacto
                </Link>
              </li>
            </ul>
          </div>

          {/* Dirección */}
          <div>
            <h4 className="font-semibold mb-4 text-turquoise">Dirección</h4>
            <p className="text-sm text-whitepure/70 leading-relaxed">
              Carrera 11 #18-18 Centro  
              Tunja, Boyacá  
              <br />
              Teléfono: 312 523 1806  
              Correo: contacto@papeleriaboyaca.com
            </p>
          </div>

          {/* Horario */}
          <div>
            <h4 className="font-semibold mb-4 text-turquoise">Horario de atención</h4>
            <p className="text-sm text-whitepure/70 leading-relaxed">
              Lunes a Viernes: 8:00 AM – 6:00 PM  
              Sábados: 9:00 AM – 5:00 PM  
            </p>
          </div>

        </div>

        {/* Separador */}
        <div className="border-t border-whitepure/20 mt-10 pt-6 text-center text-xs text-whitepure/50">
          © {new Date().getFullYear()} Papelería de Boyacá — Todos los derechos reservados.
        </div>
      </div>
    </footer>
  );
};
