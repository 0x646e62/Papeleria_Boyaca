import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";

export default function CheckoutPage() {
  const { items, clearCart } = useCart();
  const navigate = useNavigate();

  const total = items.reduce(
    (sum, i) => sum + i.producto.precio * i.cantidad,
    0
  );

  const handleCheckout = () => {
    // 🔹 Aquí podrías integrar pasarela de pago (ej. Stripe, PayPal)
    alert("✅ Pedido confirmado. ¡Gracias por tu compra!");
    clearCart();
    navigate("/"); // Redirige al home después de finalizar
  };

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Finalizar compra</h1>

      {items.length === 0 ? (
        <p className="text-gray-500">Tu carrito está vacío.</p>
      ) : (
        <div className="space-y-6">
          <ul className="divide-y">
            {items.map((i) => (
              <li key={i.producto.id} className="flex justify-between py-2">
                <span>
                  {i.producto.nombre} x {i.cantidad}
                </span>
                <span className="font-semibold">
                  ${(i.producto.precio * i.cantidad).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex justify-between items-center border-t pt-4">
            <span className="text-lg font-bold">Total:</span>
            <span className="text-lg font-bold">${total.toFixed(2)}</span>
          </div>

          <Button
            onClick={handleCheckout}
            className="w-full bg-turquoise hover:bg-coral text-white font-semibold py-3 rounded-lg"
          >
            Finalizar pedido
          </Button>
        </div>
      )}
    </div>
  );
}
