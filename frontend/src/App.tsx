// src/App.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { MainLayout } from "./layouts/MainLayout";
import { DashboardLayout } from "./layouts/DashboardLayout";

import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { ForgotPassword } from "./pages/ForgotPassword";
import { ResetPassword } from "./pages/ResetPassword";

import DashboardHome from "./pages/Admin/DashboardHome";
import UsersList from "./pages/Users/UsersList";
import UserFormPage from "./pages/Users/UserFormPage";
import { Home } from "lucide-react";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 🌐 Sección pública con MainLayout */}
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />
        </Route>

        {/* 🔐 Sección privada (solo ADMIN) */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute role="ADMIN">
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardHome />} />
          <Route path="usuarios" element={<UsersList />} />
          <Route path="usuarios/nuevo" element={<UserFormPage />} />
          <Route path="usuarios/:id/editar" element={<UserFormPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
