// src/pages/pedidos/PedidoFormPage.tsx
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getPedido } from "@/services/pedidoService";
import { getUsers } from "@/services/userService";

import { Pedido } from "@/types";
import { Icon } from "@/ui/icons";
import { getProducts } from '@/services/productService';
import PedidoForm from "./PedidoForm";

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

export default function PedidoFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [usuarios, setUsuarios] = useState<UsuarioOption[]>([]);
  const [productos, setProductos] = useState<ProductoOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (id) {
          const p = await getPedido(Number(id));
          setPedido(p);
        }
        const [u, pr] = await Promise.all([getUsers(), getProducts()]);
        setUsuarios(u);
        setProductos(pr);
      } catch (err) {
        console.error(err);
        setError("No se pudo cargar la información");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-gray-500">
        <Icon name="spinner" className="animate-spin mr-2" /> Cargando...
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header con volver */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-turquoise">
          {id ? "Editar pedido" : "Nuevo pedido"}
        </h1>
        <Link
          to="/admin/pedidos"
          className="flex items-center gap-2 bg-lightgray text-charcoal px-4 py-2 rounded-lg hover:bg-gray-300 transition"
        >
          <Icon name="chevronLeft" /> Volver
        </Link>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="bg-coral/10 text-coral px-4 py-2 rounded mb-4">
          <Icon name="warn" className="inline mr-2" /> {error}
        </div>
      )}

      {/* Formulario */}
      <PedidoForm
        initialData={pedido ?? undefined}
        onSuccess={() => navigate("/admin/pedidos")}
        usuarios={usuarios}
        productos={productos} // 👈 ahora también pasamos productos
      />
    </div>
  );
}
