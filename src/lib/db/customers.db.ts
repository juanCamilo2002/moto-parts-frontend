import Dexie, { Table } from "dexie";
import { Customer } from "@/types";


export class AppDB extends Dexie {
    customers!: Table<Customer, number>;

    constructor(){
        super('MotoPartsDB');
        this.version(1).stores({
            customers: '++localId, id, first_name, email, phone, synced',
        });
    }
}
export const db = new AppDB();