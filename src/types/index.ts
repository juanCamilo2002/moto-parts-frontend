export interface Brand {
  id: number;
  name: string;
}

export interface Category {
  id: number;
  name: string;
  description: string;
}

export interface Product {
  id?: number;
  brand: Brand;
  category: Category;
  name: string;
  description: string;
  price: number;
  image?: string;
  stock: number;
  created_at: string;
  created_by: number;
  synced?: boolean;
  _deleted?: boolean;
}


export interface Customer {
  id?: number;
  localId?: number;
  customer_type: string,
  first_name: string;
  last_name: string;
  company_name?: string,
  identification_type: string;
  identification_number: string;
  phone: string,
  email: string;
  created_at?: string;
  seller?: number;
  synced?: boolean;
  _deleted?: boolean;
}

export interface CartItem {
  id: number;
  product: Product;
  quantity: number;
}

export interface Cart {
  id: number;
  localId?: number;
  customer: Customer;
  items_detail: CartItem[];
  is_active: boolean;
  created_at: string;
  synced: boolean;
  _checkoutPending?: boolean;
}

export interface OrderItem {
  id: number;
  product: Product;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  items_detail: OrderItem[];
  customer: Customer;
  seller: number;
  total: number;
  status: string;
  created_at: string;
  synced?: boolean;
}