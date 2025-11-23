import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/poppins";
import "@fontsource/inter";
import App from "./App.tsx";
import "@/styles/theme.css";
import "./styles/globals.css";

import { CartProvider } from "@/context/CartContext"; // 🔹 Importa el provider

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <CartProvider>
      <App />
    </CartProvider>
  </StrictMode>
);
