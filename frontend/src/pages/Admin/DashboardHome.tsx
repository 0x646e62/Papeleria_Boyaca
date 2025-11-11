import { Icon } from "../../ui/icons";

export default function DashboardHome() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-turquoise)]">
        Bienvenido al Panel Administrativo
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card flex items-center gap-4">
          <Icon name="user" size={32} className="text-[var(--color-turquoise)]" />
          <div>
            <p className="text-gray-500 text-sm">Usuarios registrados</p>
            <h2 className="text-xl font-semibold">25</h2>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <Icon name="edit" size={32} className="text-[var(--color-coral)]" />
          <div>
            <p className="text-gray-500 text-sm">Productos activos</p>
            <h2 className="text-xl font-semibold">134</h2>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <Icon name="filter" size={32} className="text-[var(--color-lavender)]" />
          <div>
            <p className="text-gray-500 text-sm">Categorías</p>
            <h2 className="text-xl font-semibold">12</h2>
          </div>
        </div>
      </div>
    </div>
  );
}
