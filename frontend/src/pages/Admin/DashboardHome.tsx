// src/pages/Admin/DashboardHome.tsx
import { useEffect, useState } from "react";
import { Icon } from "../../ui/icons";
import { getUsers } from "../../services/userService";
import { getRoles } from "../../services/roleService";
import { getCategories } from "../../services/categoryService";
import { getProducts } from "../../services/productService";
import { getDirecciones, getPedidos } from "@/services";

export default function DashboardHome() {
  const [userCount, setUserCount] = useState(0);
  const [roleCount, setRoleCount] = useState(0);
  const [categoryCount, setCategoryCount] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [pedidoscount, setPedidoscount] = useState(0);
  const [direccionescount, setDireccionescount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const users = await getUsers();
        const roles = await getRoles();
        const categories = await getCategories();
        const products = await getProducts();
        const pedidos = await getPedidos(); 
        const direcciones = await getDirecciones();

        setUserCount(users.length);
        setRoleCount(roles.length);
        setCategoryCount(categories.length);
        setProductCount(products.length);
        setPedidoscount(pedidos.length);
        setDireccionescount(direcciones.length);
      } catch (err) {
        console.error("Error al cargar dashboard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const cards = [
    {
      label: "Usuarios",
      icon: "user",
      count: userCount,
      path: "/admin/usuarios",
      color: "text-[var(--color-turquoise)]",
    },
    {
      label: "Roles",
      icon: "lock",
      count: roleCount,
      path: "/admin/roles",
      color: "text-[var(--color-coral)]",
    },
    {
      label: "Categorías",
      icon: "categories",
      count: categoryCount,
      path: "/admin/categorias",
      color: "text-[var(--color-lavender)]",
    },
    {
      label: "Productos",
      icon: "products",
      count: productCount,
      path: "/admin/productos",
      color: "text-[var(--color-sky)]",
    },
    {
      label: "Pedidos",
      icon: "orders",
      count: pedidoscount,
      path: "/admin/pedidos",
      color: "text-[var(--color-turquoise)]",
    },
    {
      label: "Direcciones de envío",
      icon: "shipping",
      count: direccionescount,
      path: "/admin/direccionesenvio",
      color: "text-[var(--color-coral)]",
    },
  ];

  if (loading)
    return (
      <div className="flex justify-center items-center h-64 text-gray-500">
        <Icon name="spinner" className="animate-spin mr-2" /> Cargando dashboard...
      </div>
    );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-turquoise)]">
        Bienvenido al Panel Administrativo
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((c) => (
          <a
            key={c.label}
            href={c.path}
            className="card flex items-center gap-4 p-4 bg-white rounded-xl shadow hover:shadow-lg transition"
          >
            <Icon name={c.icon as any} size={32} className={c.color} />
            <div>
              <p className="text-gray-500 text-sm">{c.label}</p>
              <h2 className="text-xl font-semibold">{c.count}</h2>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
