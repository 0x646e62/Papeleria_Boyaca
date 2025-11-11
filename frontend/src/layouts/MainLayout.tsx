import { Outlet } from "react-router-dom";
import { Footer } from "../components/Footer";
import { NavbarPublic } from "../components/NavbarPublic";

export function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-lightgray)]">
      <NavbarPublic />
      <main className="flex-grow flex items-center justify-center px-4 py-10">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}