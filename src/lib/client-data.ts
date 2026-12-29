import { useCartStore } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";

/** Çıkışta ya da hesap değişince önceki kişinin sepeti ve kart notu cihazda kalmaz. */
export function clearClientData() {
  useCartStore.getState().clear();
  useUIStore.setState({ favorites: [], cardMessage: "", city: "", district: "" });
  try {
    sessionStorage.removeItem("checkout-draft");
  } catch {
    // Depolama kapalıysa silinecek bir şey de yoktur
  }
}
