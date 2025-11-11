export default function Unauthorized() {
  return (
    <div className="min-h-[85vh] flex flex-col justify-center items-center text-center">
      <h1 className="text-4xl font-bold text-[var(--color-coral)] mb-2">Acceso denegado</h1>
      <p className="text-gray-600">
        No tienes permisos para acceder a esta sección.
      </p>
    </div>
  );
}
