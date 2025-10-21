import { Cart } from "@/types";
import { create } from "zustand";
import { cartServices } from "../services/cart.service";
import { enqueueSnackbar } from "notistack";
import { db } from "@/lib/db/cart.db";
import { db as productsDb } from "@/lib/db/products.db";

interface CartState {
  carts: Cart[];
  loading: boolean;
  fetchCarts: () => Promise<void>;
  updateCartItem: (cartId: number | undefined, productId: number | undefined, quantity: number) => Promise<void>;
  syncOfflineChanges: () => Promise<void>;
}

export const useCartStore = create<CartState>((set, get) => ({
  carts: [],
  loading: false,

  fetchCarts: async () => {
    set({ loading: true });
    try {
      const online = navigator.onLine;
      let carts: Cart[] = [];

      if (online) {
        carts = await cartServices.getActiveCarts();
        await db.carts.clear();
        for (const c of carts) {
          await db.carts.put({ ...c, synced: true });
        }
      } else {
        carts = await db.carts.toArray();
      }

      set({ carts });
    } catch (error) {
      enqueueSnackbar("Error al cargar carritos", { variant: "error" });
      console.error(error);
    } finally {
      set({ loading: false });
    }
  },

  updateCartItem: async (cartId, productId, quantity) => {
    if (cartId == null || productId == null) {
      enqueueSnackbar("Error: carrito o producto inválido", { variant: "error" });
      return;
    }

    const online = navigator.onLine;
    const carts = get().carts;
    const cartIndex = carts.findIndex(c => c.id === cartId);

    if (cartIndex === -1) {
      enqueueSnackbar("Carrito no encontrado localmente", { variant: "warning" });
      return;
    }

    const targetCart = { ...carts[cartIndex], items_detail: [...carts[cartIndex].items_detail] };


    const itemIndex = targetCart.items_detail.findIndex(it => it.product?.id === productId);

    if (itemIndex >= 0) {

      if (quantity <= 0) {
        targetCart.items_detail.splice(itemIndex, 1);
      } else {
        targetCart.items_detail[itemIndex] = {
          ...targetCart.items_detail[itemIndex],
          quantity,
        };
      }
    } else {

      const maybeProduct = (await productsDb.products.get(productId)) || null;
      const productObj = maybeProduct
        ? { ...maybeProduct }
        : { id: productId, name: `Producto ${productId}`, price: 0 };

      targetCart.items_detail.push({
        id: Date.now() * -1,
        product: productObj,
        quantity,
        price: productObj.price ?? 0,
      } as any);
    }


    set({
      carts: carts.map((c, i) =>
        i === cartIndex ? { ...targetCart, items_detail: [...targetCart.items_detail] } : c
      ),
    });

    if (online) {
      try {
        const res = await cartServices.updateItem(cartId, productId, quantity);
        console.log("🟢 Respuesta backend:", res);

        if (res) {
          await db.carts.put({ ...res, synced: true });

          
          set(prev => ({
            carts: prev.carts.map(c =>
              c.id === res.id ? { ...res, items_detail: [...res.items_detail] } : c
            ),
          }));
        } else {
          await db.carts.put({ ...targetCart, synced: true });
        }

        enqueueSnackbar("Producto actualizado ✅", { variant: "success" });
      } catch (error) {
        console.warn("Error actualizando carrito en API:", error);
        await db.carts.put({ ...targetCart, synced: false });
        enqueueSnackbar("Error en la API: cambio guardado localmente", { variant: "warning" });
      }
    } else {
      await db.carts.put({ ...targetCart, synced: false });
      enqueueSnackbar("Offline: cambio guardado localmente", { variant: "info" });
    }
  },

  syncOfflineChanges: async () => {
    const offlineCarts = await db.carts.filter(o => !o.synced).toArray();
    if (offlineCarts.length === 0) return;

    enqueueSnackbar("Sincronizando carritos pendientes...", { variant: "info" });

    for (const cart of offlineCarts) {
      try {
        if (!cart.id) {
          console.warn(`Carrito sin ID remoto (${cart.localId ?? cart.id}) omitido.`);
          continue;
        }

        for (const item of cart.items_detail) {
          if (!item.product?.id) continue;
          try {
            await cartServices.updateItem(cart.id, item.product.id, item.quantity);
          } catch (errItem) {
            console.warn(`Error sincronizando item ${item.product.id} en carrito ${cart.id}`, errItem);
          }
        }

        try {
          const fresh = await cartServices.getCartCurrentCustomer(cart.customer.id!);
          await db.carts.put({ ...fresh, synced: true });
          set(prev => ({
            carts: prev.carts.map(c =>
              c.id === fresh.id ? { ...fresh, items_detail: [...fresh.items_detail] } : c
            ),
          }));
        } catch (errFetch) {
          await db.carts.put({ ...cart, synced: true });
        }
      } catch (error) {
        console.warn("⚠️ Error sincronizando carrito", cart.id, error);
      }
    }

    enqueueSnackbar("🟢 Carritos sincronizados con el servidor ✅", { variant: "success" });
  },
}));
