import { create } from "zustand";
import { Product } from "@/types";
import { productsService } from "../services/product.service";
import { db } from "@/lib/db/products.db";

interface ProductsState {
  products: Product[],
  loading: boolean;
  fetchProducts: () => Promise<void>;
  syncOfflineChanges: () => Promise<void>;
}

export const useProductsStore = create<ProductsState>((set) => ({
  products: [],
  loading: false,
  fetchProducts: async () => {
    set({ loading: true });
    try {
      const online = navigator.onLine;
      let products: Product[] = [];

      if (online) {
        products = await productsService.getAll();
        await db.products.clear();
        await db.products.bulkAdd(products.map(p => ({ ...p, synced: true })));
      } else {
        products = await db.products.toArray();
      }
      set({ products });
    } catch (error) {
      console.warn("Fallo la red, usando cache...", error);

    } finally {
      set({ loading: false });
    }
  },
  syncOfflineChanges: async (): Promise<void> => {
    if (!navigator.onLine) return;

    const unsynced: Product[] = await db.products.filter(p => !p.synced).toArray();

    for (const product of unsynced) {
      if (product._deleted) {
        await productsService.delete(product.id!);
        await db.products.delete(product.id!);
      } else if (product.id) {
        await productsService.update(product.id, product);
      } else {
        const created = await productsService.create(product);
        await db.products.update(product.id!, { ...created, synced: true })
      }
    }

    const products = await db.products.toArray();
    set({ products });
  }
}));