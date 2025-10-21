import { useProductsStore } from "@/modules/products/store/product.store";
import { useCustomersStore } from "@/modules/customers/stores/customers.store";
import { enqueueSnackbar } from "notistack";
import { useOrderStore } from "@/modules/orders/stores/order.store";
import { useCartStore } from "@/modules/cart/stores/cart.store";

let syncing = false;

export const setupOfflineSync = () => {
  const sync = async () => {
    if (syncing) return;
    syncing = true;

    enqueueSnackbar("🔄 Sincronizando cambios offline...", { variant: "info", persist: true });

    try {
      await useProductsStore.getState().syncOfflineChanges();
      await useCustomersStore.getState().syncOfflineChanges();
      await useCartStore.getState().syncOfflineChanges();
      await useOrderStore.getState().syncOfflineChanges();
      enqueueSnackbar("✅ Sincronización completada", { variant: "success", autoHideDuration: 3000 });
    } catch (error) {
      console.error("Error sincronizando offline", error);
      enqueueSnackbar("❌ Error sincronizando cambios offline", { variant: "error" });
    } finally {
      syncing = false;
    }
  };

  window.addEventListener("online", sync);
};
