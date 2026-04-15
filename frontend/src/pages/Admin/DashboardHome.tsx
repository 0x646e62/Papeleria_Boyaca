// src/pages/Admin/DashboardHome.tsx
import { useEffect, useState } from "react";
import { Icon } from "../../ui/icons";
import { getUsers } from "../../services/userService";
import { getRoles } from "../../services/roleService";
import { getCategories } from "../../services/categoryService";
import { getProducts } from "../../services/productService";
import { getDirecciones, getPedidos } from "@/services";
import { getBanners } from "@/services/bannerService";

export default function DashboardHome() {
  const [userCount, setUserCount] = useState(0);
  const [roleCount, setRoleCount] = useState(0);
  const [categoryCount, setCategoryCount] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [pedidoscount, setPedidoscount] = useState(0);
  const [direccionescount, setDireccionescount] = useState(0);
  const [bannerCount, setBannerCount] = useState(0);
  const [loading, setLoading] = useState(true);

 useEffect(() => {
  const fetchData = async () => {
    try {
      const results = await Promise.allSettled([
        getUsers(),
        getRoles(),
        getCategories(),
        getProducts(),
        getPedidos(),
        getDirecciones(),
        getBanners(),
      ]);

      const [users, roles, categories, products, pedidos, direcciones, banners] = results;

      if (users.status === "fulfilled") setUserCount(users.value.length);
      if (roles.status === "fulfilled") setRoleCount(roles.value.length);
      if (categories.status === "fulfilled") setCategoryCount(categories.value.length);
      if (products.status === "fulfilled") setProductCount(products.value.length);
      if (pedidos.status === "fulfilled") setPedidoscount(pedidos.value.length);
      if (direcciones.status === "fulfilled") setDireccionescount(direcciones.value.length);
      if (banners.status === "fulfilled") setBannerCount(banners.value.length);

      // Ver cuáles fallan
      results.forEach((r, i) => {
        if (r.status === "rejected") {
          console.error(`❌ Servicio [${i}] falló:`, r.reason);
        }
      });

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
      bg: "bg-[var(--color-turquoise)]/10",
    },
    {
      label: "Roles",
      icon: "lock",
      count: roleCount,
      path: "/admin/roles",
      color: "text-[var(--color-coral)]",
      bg: "bg-[var(--color-coral)]/10",
    },
    {
      label: "Categorías",
      icon: "categories",
      count: categoryCount,
      path: "/admin/categorias",
      color: "text-[var(--color-lavender)]",
      bg: "bg-[var(--color-lavender)]/10",
    },
    {
      label: "Productos",
      icon: "products",
      count: productCount,
      path: "/admin/productos",
      color: "text-[var(--color-sky)]",
      bg: "bg-[var(--color-sky)]/10",
    },
    {
      label: "Pedidos",
      icon: "orders",
      count: pedidoscount,
      path: "/admin/pedidos",
      color: "text-[var(--color-turquoise)]",
      bg: "bg-[var(--color-turquoise)]/10",
    },
    {
      label: "Direcciones de envío",
      icon: "shipping",
      count: direccionescount,
      path: "/admin/direccionesenvio",
      color: "text-[var(--color-coral)]",
      bg: "bg-[var(--color-coral)]/10",
    },

    {
      label: "Banners",
      icon: "image",
      count: bannerCount,
      path: "/admin/banners",
      color: "text-[var(--color-lavender)]",
      bg: "bg-[var(--color-lavender)]/10",
    },
  ];

  if (loading)
    return (
      <div className="flex justify-center items-center h-64 text-gray-500 text-sm">
        <Icon name="spinner" className="animate-spin mr-2" />
        Cargando dashboard...
      </div>
    );

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--color-turquoise)]">
          Panel Administrativo
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Resumen general del sistema
        </p>
      </div>

      {/* Cards — 2 columnas en móvil, 3 en md, 4 en lg */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
        {cards.map((c) => (
          <a
            key={c.label}
            href={c.path}
            className="flex items-center gap-3 p-3 sm:p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition border border-gray-100"
          >
            {/* Ícono con fondo de color */}
            <div className={`${c.bg} p-2 rounded-lg shrink-0`}>
              <Icon name={c.icon as any} size={22} className={c.color} />
            </div>

            {/* Texto */}
            <div className="min-w-0">
              <p className="text-gray-400 text-xs truncate">{c.label}</p>
              <h2 className="text-lg sm:text-xl font-bold text-gray-700 leading-tight">
                {c.count}
              </h2>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
