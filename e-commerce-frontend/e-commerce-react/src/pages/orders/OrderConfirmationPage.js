import React, { useEffect, useState } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import { Box, Paper, Typography, Button, Divider } from '@mui/material';
import { orderAPI } from '../../services/api';

const OrderConfirmationPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await orderAPI.getOrderById(id);
        setOrder(res.data);
      } catch (_) {}
      setLoading(false);
    })();
  }, [id]);

  return (
    <Box sx={{ py: 4 }}>
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="h5" fontWeight={800} gutterBottom>
          {loading ? 'Confirming your order…' : 'Order Confirmed'}
        </Typography>
        {!loading && order && (
          <>
            <Typography variant="body1" gutterBottom>
              Thank you! Your order #{order.id} has been confirmed.
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Typography variant="body2" color="text.secondary">
              Total: ₹{order.totalPrice} • Status: {order.status}
            </Typography>
          </>
        )}
        <Box mt={3} display="flex" gap={1}>
          <Button component={RouterLink} to="/orders" variant="contained">Go to Orders</Button>
          <Button component={RouterLink} to="/products" variant="outlined">Continue Shopping</Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default OrderConfirmationPage;


