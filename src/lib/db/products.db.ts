import { Product } from "@/types";
import Dexie, {Table} from "dexie";



export class AppDB extends Dexie {
    products!: Table<Product>;

    constructor() {
        super('MotoPartsDB');
        this.version(1).stores({
            products: '++id, name, price, synced',
        });
    }
}

export const db = new AppDB();