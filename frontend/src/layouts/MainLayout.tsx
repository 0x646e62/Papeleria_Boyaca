
import { Outlet } from "react-router-dom";
import { Header } from "../components/Header/Header";
import { Footer } from "../components/Footer/Footer";


export function MainLayout() {
  return (
    <>
      <Header />

      <main className="min-h-[85vh]">
        <Outlet />
      </main>

      <Footer />
    </>
  );
}
