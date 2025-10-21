'use client';
import React, { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { CircularProgress, Box } from '@mui/material';
import { useCartStore } from '@/modules/cart/stores/cart.store';
import CartDetailView from '@/modules/cart/components/CartDetailView';

export default function CartDetailPage() {
  const { id } = useParams();
  const { carts, fetchCarts, loading } = useCartStore();

  useEffect(() => {
    if (carts.length === 0) {
      fetchCarts();
    }
  }, []);

  const cart = carts.find(c => c.id === Number(id));

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="80vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!cart) {
    return <Box p={3}>No se encontró el carrito solicitado.</Box>;
  }

  return <CartDetailView cart={cart} />;
}
