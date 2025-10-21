import Dexie, { Table } from "dexie";
import { Cart } from "@/types";

export class AppDB extends Dexie {
    carts!: Table<Cart, number>;

    constructor() {
        super('MotoPartsDB');
        this.version(1).stores({
            carts: '++localId, id, customer.id, synced'
        });
    }
}

export const db = new AppDB();