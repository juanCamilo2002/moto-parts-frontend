"use client";
import React, { useEffect, useState } from "react";
import { useCartStore } from "../stores/cart.store";
import { Cart, Product } from "@/types";
import {
  Typography,
  Card,
  CardContent,
  Grid,
  IconButton,
  Box,
  Divider,
  Button,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Autocomplete,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import SyncIcon from "@mui/icons-material/Sync";
import WifiOffIcon from "@mui/icons-material/WifiOff";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import { useProductsStore } from "@/modules/products/store/product.store";

interface Props {
  cart: Cart;
}

export default function CartDetailView({ cart }: Props) {
  const { updateCartItem, syncOfflineChanges } = useCartStore();
  const { products, fetchProducts, loading: loadingProducts } = useProductsStore();

  const [openDialog, setOpenDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleQuantityChange = (productId: number, quantity: number) => {
    updateCartItem(cart.id!, productId, quantity);
  };

  const handleAddItem = () => {
    if (!selectedProduct) return;
    updateCartItem(cart.id!, selectedProduct.id!, quantity);
    setOpenDialog(false);
    setSelectedProduct(null);
    setQuantity(1);
  };

  const total = cart.items_detail.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  return (
    <Box maxWidth="800px" mx="auto" mt={4}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" fontWeight="bold">
          🛒 Carrito de {cart.customer?.first_name || "Cliente"}
        </Typography>

        <Box display="flex" alignItems="center" gap={1}>
          {!navigator.onLine && (
            <Tooltip title="Estás offline, los cambios se guardan localmente">
              <WifiOffIcon color="warning" />
            </Tooltip>
          )}
          <Button
            variant="outlined"
            startIcon={<SyncIcon />}
            onClick={syncOfflineChanges}
            disabled={!navigator.onLine}
          >
            Sincronizar
          </Button>
        </Box>
      </Box>

      <Divider sx={{ mb: 3 }} />

      {/* Botón para agregar producto */}
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button
          variant="contained"
          startIcon={<AddShoppingCartIcon />}
          onClick={() => setOpenDialog(true)}
        >
          Agregar producto
        </Button>
      </Box>

      {/* Lista de items */}
      {cart.items_detail.length === 0 ? (
        <Typography color="text.secondary">Este carrito está vacío.</Typography>
      ) : (
        <Grid container spacing={2}>
          {cart.items_detail.map((item) => (
            <Grid
              component={"div"}
              size={{ xs: 12}}
              key={item.product.id ?? item.product.name}
            >
              <Card>
                <CardContent sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Box>
                    <Typography variant="subtitle1" fontWeight={600}>
                      {item.product.name}
                    </Typography>
                    <Typography color="text.secondary">
                      Precio: ${item.product.price.toLocaleString()} <br />
                      Subtotal: $
                      {(item.product.price * item.quantity).toLocaleString()}
                    </Typography>
                  </Box>

                  <Box display="flex" alignItems="center" gap={1}>
                    <IconButton
                      onClick={() => {
                        if (item.product.id == null) return;
                        handleQuantityChange(
                          item.product.id,
                          Math.max(1, item.quantity - 1)
                        );
                      }}
                      size="small"
                      color="primary"
                    >
                      <RemoveIcon />
                    </IconButton>

                    <Typography>{item.quantity}</Typography>

                    <IconButton
                      onClick={() => {
                        if (item.product.id == null) return;
                        handleQuantityChange(item.product.id, item.quantity + 1);
                      }}
                      size="small"
                      color="primary"
                    >
                      <AddIcon />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Total */}
      <Divider sx={{ mt: 4, mb: 2 }} />
      <Box display="flex" justifyContent="flex-end">
        <Typography variant="h6" fontWeight="bold">
          Total: ${total.toLocaleString()}
        </Typography>
      </Box>

      {/* Diálogo para agregar producto */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} fullWidth>
        <DialogTitle>Agregar producto al carrito</DialogTitle>
        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            mt: 1,
          }}
        >
          <Autocomplete
            loading={loadingProducts}
            options={products}
            getOptionLabel={(p) => `${p.name} — $${p.price}`}
            value={selectedProduct}
            onChange={(_, newValue) => setSelectedProduct(newValue)}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Buscar producto"
                placeholder="Escribe para buscar..."
              />
            )}
          />

          <TextField
            type="number"
            label="Cantidad"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
            inputProps={{ min: 1 }}
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancelar</Button>
          <Button
            onClick={handleAddItem}
            variant="contained"
            disabled={!selectedProduct}
          >
            Agregar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
