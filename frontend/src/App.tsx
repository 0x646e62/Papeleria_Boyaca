// ========================================
// App.tsx - Papelería Boyacá
// ========================================

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Unauthorized from "./pages/Unauthorized";
import DashboardHome from "./pages/admin/DashboardHome";
import UsersList from "./pages/users/UsersList";
import UserFormPage from "./pages/users/UserFormPage";
import { MainLayout } from "./layouts/MainLayout";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { ForgotPassword } from "./pages/ForgotPassword";
import { ResetPassword } from "./pages/ResetPassword"; 
import { ProtectedRoute } from "./components/ProtectedRoute";
import "./styles/globals.css";
import { AdminLayout } from "./layouts/AdminLayout";
import BannersPage from "./pages/banners/BannersPage";
import RolesList from "./pages/role/RolesList";
import RoleFormPage from "./pages/role/RoleFormPage";
import CategoriesList from "./pages/categories/CategoriesList";
import CategoryFormPage from "./pages/categories/CategoryFormPage";
import ProductsList from "./pages/products/ProductsList";
import ProductFormPage from "./pages/products/ProductFormPage";
import PedidosList from "./pages/pedidos/PedidosList";
import PedidoFormPage from "./pages/pedidos/PedidoFormPage";
import PedidoDetail from "./pages/pedidos/PedidoDetail";
import DireccionEnvioList from "./pages/direcciones/DireccionEnvioList";
import DireccionEnvioFormPage from "./pages/direcciones/DireccionEnvioFormPage";

// 👉 Importa las páginas públicas
import CatalogPage from "./pages/catalog/CatalogPage";
import CartPage from "./pages/CartPage"; // 🛒 Carrito
import CheckoutPage from "./pages/CheckoutPage"; // 💳 Checkout (opcional)
import PerfilClientePage from "./pages/perfil/PerfilClientePage";
import CatalogPageComplet from "./pages/catalog/CatalogPageComplet";
import PerfilLayout from "./layouts/PerfilLayout";
import PerfilDireccionesPage from "./pages/perfil/PerfilDireccionesPage";
import PerfilDatosPage from "./pages/perfil/PerfilDatosPage";
import PerfilDireccionFormPage from "./pages/perfil/PerfilDireccionFormPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 🌐 Layout global */}
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
           <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="unauthorized" element={<Unauthorized />} />

          {/* 📦 Catálogo público */}
          <Route path="catalogo" element={<CatalogPage />} />
          <Route path="catalogo/:idCategoria" element={<CatalogPage />} />
          <Route path="catalogoCompleto" element={<CatalogPageComplet />} />

          {/* 🛒 Carrito */}
          <Route path="carrito" element={<CartPage />} />

          {/* 💳 Checkout */}
          <Route path="checkout" element={<CheckoutPage />} />

          {/* 👤 Perfil Cliente */}
          <Route path="/perfil" element={<PerfilLayout />}>
            {/* 👉 Index route: cuando entras a /perfil */}
            <Route index element={<Navigate to="pedidos" replace />} />

            <Route path="pedidos" element={<PerfilClientePage />} />
            <Route path="direcciones" element={<PerfilDireccionesPage />} />
            <Route path="direcciones/nueva" element={<PerfilDireccionFormPage />} />
            <Route path="direcciones/:id/editar" element={<PerfilDireccionFormPage />} />
            <Route path="datos" element={<PerfilDatosPage />} />
          </Route>
        </Route>

        {/* 🔐 Admin Dashboard */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardHome />} />

          {/* Banners */}
          <Route path="banners" element={<BannersPage />} />

          {/* Usuarios */}
          <Route path="usuarios" element={<UsersList />} />
          <Route path="usuarios/nuevo" element={<UserFormPage />} />
          <Route path="usuarios/:id/editar" element={<UserFormPage />} />

          {/* Roles */}
          <Route path="roles" element={<RolesList />} />
          <Route path="roles/nuevo" element={<RoleFormPage />} />
          <Route path="roles/:id/editar" element={<RoleFormPage />} />

          {/* Categorías */}
          <Route path="categorias" element={<CategoriesList />} />
          <Route path="categorias/nuevo" element={<CategoryFormPage />} />
          <Route path="categorias/:id/editar" element={<CategoryFormPage />} />

          {/* Productos */}
          <Route path="productos" element={<ProductsList />} />
          <Route path="productos/nuevo" element={<ProductFormPage />} />
          <Route path="productos/:id/editar" element={<ProductFormPage />} />

          {/* Pedidos */}
          <Route path="pedidos" element={<PedidosList />} />
          <Route path="pedidos/nuevo" element={<PedidoFormPage />} />
          <Route path="pedidos/:id/editar" element={<PedidoFormPage />} />
          <Route path="pedidos/:id" element={<PedidoDetail />} />

          {/* Direcciones de envío */}
          <Route path="direccionesenvio" element={<DireccionEnvioList />} />
          <Route
            path="direccionesenvio/nuevo"
            element={<DireccionEnvioFormPage />}
          />
          <Route
            path="direccionesenvio/:id/editar"
            element={<DireccionEnvioFormPage />}
          />
        </Route>

        {/* ❌ 404 */}
        <Route
          path="*"
          element={
            <div className="flex flex-col items-center justify-center h-screen text-center">
              <h1 className="text-3xl font-bold text-[var(--color-coral)] mb-2">
                404 - Página no encontrada
              </h1>
              <p className="text-gray-500">
                La ruta que intentas acceder no existe o no tienes permiso.
              </p>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
