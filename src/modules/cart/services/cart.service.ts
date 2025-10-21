import api from "@/api/axios";

export const cartServices = {
  getActiveCarts: async () => {
    const res = await api.get('/orders/carts/active-carts/');
    return res.data;
  },
  getCartCurrentCustomer: async (customerId: number) => {
    const res = await api.get('/orders/carts/current/' + customerId);
    return res.data;
  },
  updateItem: async (cartId: number, productId: number, quantity: number) => {
    const res = await api.post(`/orders/carts/${cartId}/add-item/`, {
      product_id: productId,
      quantity,
    });
    return res.data;
  }

};
