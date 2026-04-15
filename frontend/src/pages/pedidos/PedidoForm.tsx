// src/components/PedidoForm.tsx
import { useState } from "react";
import { createPedido, updatePedidoEstado } from "@/services/pedidoService";
import { Pedido, DetallePedido } from "@/types";

interface UsuarioOption {
  id: number;
  nombre: string;
  email: string;
}

interface ProductoOption {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
}

interface PedidoFormProps {
  initialData?: Pedido; // si viene, es edición
  onSuccess?: (pedido: Pedido) => void;
  usuarios?: UsuarioOption[]; // para el select de usuarios
  productos?: ProductoOption[]; // para el select de productos en detalles
}

export default function PedidoForm({
  initialData,
  onSuccess,
  usuarios,
  productos,
}: PedidoFormProps) {
  const [idUsuario, setIdUsuario] = useState<number | "">(initialData?.idUsuario ?? "");
  const [estado, setEstado] = useState<Pedido["estado"]>(
    initialData?.estado ?? "PENDIENTE"
  );
  const [detalles, setDetalles] = useState<DetallePedido[]>(
    initialData?.detalles ?? []
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const addDetalle = () => {
    setDetalles((prev) => [
      ...prev,
      { idDetalle: 0, idProducto: 0, cantidad: 1, subtotal: 0 },
    ]);
  };

  const removeDetalle = (index: number) => {
    setDetalles((prev) => prev.filter((_, i) => i !== index));
  };

  const updateDetalle = (
    index: number,
    field: keyof DetallePedido,
    value: number
  ) => {
    const copy = [...detalles];
    (copy[index] as any)[field] = value;

    const producto = productos?.find((p) => p.id === copy[index].idProducto);
    const precio = producto?.precio ?? 0;
    const cantidad = copy[index].cantidad ?? 0;
    copy[index].subtotal = cantidad * precio;

    setDetalles(copy);
  };

  const validarForm = () => {
    setErrorMsg(null);
    if (!initialData) {
      if (!idUsuario || Number.isNaN(Number(idUsuario))) {
        setErrorMsg("Selecciona un usuario válido.");
        return false;
      }
      if (!detalles.length) {
        setErrorMsg("Agrega al menos un producto al pedido.");
        return false;
      }
      for (const d of detalles) {
        if (!d.idProducto) {
          setErrorMsg("Todos los detalles deben tener un producto seleccionado.");
          return false;
        }
        if (!d.cantidad || d.cantidad < 1) {
          setErrorMsg("La cantidad debe ser al menos 1.");
          return false;
        }
        const prod = productos?.find((p) => p.id === d.idProducto);
        if (prod && d.cantidad > prod.stock) {
          setErrorMsg(
            `La cantidad (${d.cantidad}) supera el stock disponible (${prod.stock}) para ${prod.nombre}.`
          );
          return false;
        }
      }
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validarForm()) return;

    setLoading(true);
    try {
      let pedido: Pedido;
      if (initialData) {
        pedido = await updatePedidoEstado(initialData.id, estado);
      } else {
        pedido = await createPedido({
          idUsuario: Number(idUsuario),
          estado,
          detalles,
        });
      }
      onSuccess?.(pedido);
    } catch (err) {
      console.error(err);
      setErrorMsg("Error al guardar el pedido. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 space-y-4">
      <h2 className="text-xl font-bold">
        {initialData ? "Editar pedido" : "Crear nuevo pedido"}
      </h2>

      {errorMsg && (
        <div className="bg-coral/10 text-coral px-4 py-2 rounded">
          {errorMsg}
        </div>
      )}

      {!initialData && (
        <div>
          <label className="block text-sm font-medium">Usuario</label>
          <select
            value={idUsuario}
            onChange={(e) => setIdUsuario(Number(e.target.value))}
            className="mt-1 w-full border rounded px-3 py-2"
            required
          >
            <option value="">Seleccione un usuario...</option>
            {usuarios?.map((u) => (
              <option key={u.id} value={u.id}>
                {u.nombre} ({u.email})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Detalles dinámicos (solo en creación) */}
      {!initialData && (
        <div>
          <label className="block text-sm font-medium">Detalles del pedido</label>
          <div className="space-y-2">
            {detalles.map((d, idx) => {
              const producto = productos?.find((p) => p.id === d.idProducto);
              return (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-center">
                  <select
                    value={d.idProducto}
                    onChange={(e) =>
                      updateDetalle(idx, "idProducto", Number(e.target.value))
                    }
                    className="border rounded px-2 py-1"
                    required
                  >
                    <option value="">Seleccione producto...</option>
                    {productos?.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre} - ${p.precio} (Stock: {p.stock})
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    placeholder="Cantidad"
                    value={d.cantidad}
                    min={1}
                    max={producto?.stock ?? 999}
                    onChange={(e) =>
                      updateDetalle(idx, "cantidad", Number(e.target.value))
                    }
                    className="border rounded px-2 py-1"
                    required
                  />

                  <div className="text-sm">
                    Subtotal: ${d.cantidad * (producto?.precio ?? 0)}
                  </div>

                  <button
                    type="button"
                    onClick={() => removeDetalle(idx)}
                    className="justify-self-start md:justify-self-end bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200"
                  >
                    Quitar
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={addDetalle}
            className="mt-2 bg-lightgray px-3 py-1 rounded hover:bg-gray-300"
          >
            + Agregar producto
          </button>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium">Estado</label>
        <select
          value={estado}
          onChange={(e) => setEstado(e.target.value as Pedido["estado"])}
          className="mt-1 w-full border rounded px-3 py-2"
        >
          <option value="PENDIENTE">PENDIENTE</option>
          <option value="PROCESADO">PROCESADO</option>
          <option value="ENVIADO">ENVIADO</option>
          <option value="ENTREGADO">ENTREGADO</option>
          <option value="CANCELADO">CANCELADO</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-turquoise hover:bg-coral text-white font-semibold px-4 py-2 rounded"
      >
        {loading ? "Guardando..." : "Guardar"}
      </button>
    </form>
  );
}
