import { Order } from "@/types";
import Dexie, { Table } from "dexie";


export class AppDB extends Dexie {
    orders!: Table<Order, number>;

    constructor(){
        super('MotoPartsDB');
        this.version(1).stores({
            orders: '++id, customer, seller, status, synced',
        });
    }
}

export const db = new AppDB();