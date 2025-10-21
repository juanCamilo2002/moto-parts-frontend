"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/modules/cart/stores/cart.store";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  CircularProgress,
  Divider,
  Button,
} from "@mui/material";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import VisibilityIcon from "@mui/icons-material/Visibility";

export default function CartPage() {
  const { carts, fetchCarts, loading } = useCartStore();
  const router = useRouter();

  useEffect(() => {
    fetchCarts();
  }, [fetchCarts]);

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      {/* Header */}
      <Box display="flex" alignItems="center" gap={1} mb={3}>
        <ShoppingCartIcon color="primary" fontSize="large" />
        <Typography variant="h4" fontWeight={600}>
          Carritos Activos
        </Typography>
      </Box>

      {/* Contenido */}
      {loading ? (
        <Box display="flex" justifyContent="center" mt={5}>
          <CircularProgress />
        </Box>
      ) : carts.length === 0 ? (
        <Typography color="text.secondary" align="center">
          No hay carritos disponibles.
        </Typography>
      ) : (
        <Grid container spacing={2}>
          {carts.map((cart) => (
            <Grid
              key={cart.id || cart.localId}
              component={"div"}
              size={{ xs: 12, sm: 6, md: 4 }}
            >
              <Card
                variant="outlined"
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "0.2s",
                  "&:hover": { boxShadow: 4, transform: "translateY(-2px)" },
                }}
              >
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {cart.customer?.first_name} {cart.customer?.last_name}
                  </Typography>

                  <Divider sx={{ my: 1 }} />

                  <Typography variant="body2" color="text.secondary">
                    Productos: {cart.items_detail?.length || 0}
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                    Total: $
                    {cart.items_detail
                      ?.reduce(
                        (acc, item) => acc + item.product.price * item.quantity,
                        0
                      )
                      .toFixed(2) || 0}
                  </Typography>

                  <Typography
                    sx={{
                      mt: 2,
                      color: cart.synced ? "success.main" : "warning.main",
                      fontWeight: 600,
                    }}
                  >
                    {/* {cart.synced ? "Sincronizado ✅" : "Pendiente ⚠️"} */}
                  </Typography>

                  {/* Botón de detalles */}
                  <Button
                    fullWidth
                    variant="contained"
                    color="primary"
                    size="small"
                    startIcon={<VisibilityIcon />}
                    sx={{ mt: 2, textTransform: "none" }}
                    onClick={() => router.push(`/dashboard/cart/${cart.id}`)}
                    disabled={!cart.id} 
                  >
                    Ver detalles
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
