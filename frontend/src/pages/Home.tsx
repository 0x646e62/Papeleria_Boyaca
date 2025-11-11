import { Icon } from "../ui/icons";

export function Home() {
  return (
    <section className="container mx-auto px-4 py-10 text-center">
      <h1 className="text-3xl font-bold text-[var(--color-charcoal)] mb-4">
        Bienvenido a Papelería Boyacá
      </h1>
      <p className="text-gray-600 mb-6">
        Encuentra todo en arte, oficina, escolar y tecnología 🛍️
      </p>

      <div className="flex justify-center gap-4 flex-wrap">
        <button className="flex items-center gap-2 bg-[var(--color-turquoise)] text-white px-4 py-2 rounded-xl hover:opacity-90">
          <Icon name="shoppingCart" /> Ver catálogo
        </button>
        <button className="flex items-center gap-2 border border-[var(--color-turquoise)] text-[var(--color-turquoise)] px-4 py-2 rounded-xl hover:bg-[var(--color-turquoise)] hover:text-white transition">
          <Icon name="user" /> Iniciar sesión
        </button>
      </div>
    </section>
  );
}

export default Home;
