import { create } from "zustand";
import { orderServices } from '../services/order.service';
import { db } from "@/lib/db/orders.db";
import { Order } from "@/types";
import { enqueueSnackbar } from "notistack";

interface OrderState {
  orders: Order[];
  loading: boolean;
  fetchOrders: () => Promise<void>;
  updateStatus: (orderId: number, status: string) => Promise<void>;
  syncOfflineChanges: () => Promise<void>;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
  loading: false,

  fetchOrders: async () => {
    set({ loading: true });

    try {
      const online = navigator.onLine;
      let orders: Order[] = [];
      if (online) {
        orders = await orderServices.getOrders();
        await db.orders.clear();
        await db.orders.bulkAdd(orders.map(o => ({ ...o, synced: true })));
      } else {
        orders = await db.orders.toArray();
      }
      set({ orders });
    } catch (error) {
      console.warn("Error al obtener pedidos:", error);
    } finally {
      set({ loading: false });
    }
  },

  updateStatus: async (orderId, status) => {
    const online = navigator.onLine;
    const orders = get().orders;
    const orderIndex = orders.findIndex(o => o.id === orderId);

    if (orderIndex === -1) return;

    const updatedOrder = { ...orders[orderIndex], status };

    set({
      orders: orders.map(o => (o.id === orderId ? updatedOrder : o))
    });
    if (online) {
      try {
        const res = await orderServices.updateStatus(orderId, status);
        await db.orders.update(orderId, { ...res, synced: true });
        enqueueSnackbar('Estado actualizado ✅', { variant: "success" });
      } catch (error) {
        console.warn('Error actualizando en API, se guardará offline', error);
        await db.orders.update(orderId, { ...updatedOrder, synced: false });
      }
    } else {
      await db.orders.update(orderId, { ...updatedOrder, synced: false });
      enqueueSnackbar('Offline: cambio guardado localmente', { variant: 'info' });
    }
  },

  syncOfflineChanges: async () => {
    if (!navigator.onLine) return;

    const unsynced: Order[] = await db.orders.filter(o => !o.synced).toArray();

    for (const order of unsynced) {
      try {
        const res = await orderServices.updateStatus(order.id, order.status);
        await db.orders.update(order.id!, { ...res, synced: true });
      } catch (error) {
        console.error('Error sincronizando pedido offline', order, error);
      }
    }

    const allOrders = await db.orders.toArray();
    set({ orders: allOrders });
  }
}));
