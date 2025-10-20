import { create } from "zustand";
import { Customer } from "@/types";
import { db } from "@/lib/db/customers.db";
import { customerService } from "../services/customer.service";

interface CustomerState {
  customers: Customer[];
  activeCustomer: Customer | null;
  loading: boolean;
  fetchCustomers: () => Promise<void>;
  setActiveCustomer: (customer: Customer) => void;
  addCustomer: (customer: Customer) => Promise<void>;
  syncOfflineChanges: () => Promise<void>;
}

export const useCustomersStore = create<CustomerState>((set, get) => ({
  customers: [],
  activeCustomer: null,
  loading: false,

  fetchCustomers: async () => {
    set({ loading: true });
    try {
      if (navigator.onLine) {
        const customers: Customer[] = await customerService.getAll();
        await db.customers.clear();
        await db.customers.bulkAdd(customers.map(c => ({ ...c, synced: true })));
        set({ customers });
      } else {
        const customers = await db.customers.toArray();
        set({ customers });
      }
    } catch (error) {
      console.warn("Fallo la red, usando cache...", error);
    } finally {
      set({ loading: false });
    }
  },

  setActiveCustomer: (customer) => set({ activeCustomer: customer }),

  addCustomer: async (customer) => {
    const online = navigator.onLine;
    const c: Customer = {
      ...customer,
      created_at: new Date().toISOString(),
      synced: online,
    };

    if (online) {
      try {
        const created = await customerService.create(c);
        await db.customers.add({ ...created, synced: true });
        set(state => ({ customers: [...state.customers, { ...created, synced: true }] }));
        return;
      } catch (error) {
        console.warn("No se pudo guardar en la API, se guardará offline", error);
        c.synced = false;
      }
    }

    const localId = await db.customers.add(c);
    set(state => ({ customers: [...state.customers, { ...c, localId }] }));
  },

  syncOfflineChanges: async () => {
    if (!navigator.onLine) return;

    const unsynced = await db.customers.filter(c => !c.synced).toArray();

    for (const customer of unsynced) {
      try {
        if (!customer.id) {
          const created = await customerService.create(customer);
          await db.customers.delete(customer.localId!);
          await db.customers.add({ ...created, synced: true });
        }
        else if (customer.id && customer.synced === false) {
          await customerService.update(customer.id, customer);
          await db.customers.update(customer.localId!, { synced: true });
        }
      } catch (error) {
        console.error("Error sincronizando cliente", customer, error);
      }
    }

    const customers = await db.customers.toArray();
    set({ customers });
  },
}));
