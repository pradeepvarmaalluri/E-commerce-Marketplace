import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Paper, TextField, Grid, Button, Divider, CircularProgress } from '@mui/material';
import { submitOrderFromCart, fetchOrders } from '../../store/slices/orderSlice';
import { paymentAPI, orderAPI } from '../../services/api';
import { showSnackbar } from '../../store/slices/uiSlice';

const CheckoutPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading } = useSelector((s) => s.orders);
  const auth = useSelector((s) => s.auth || {});
  const [address, setAddress] = useState('');

  const loadRazorpay = () =>
    new Promise((resolve) => {
      if (document.getElementById('razorpay-sdk')) return resolve(true);
      const script = document.createElement('script');
      script.id = 'razorpay-sdk';
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePlaceOrder = async () => {
    try {
      // 1) Create order from cart (PENDING)
      const created = await dispatch(submitOrderFromCart(address)).unwrap();
      const orderId = created?.id;
      const amount = Number(created?.totalPrice || 0);
      if (!orderId || !(amount > 0)) {
        throw new Error('Invalid order response: missing id or amount');
      }

      // 2) Create payment order in backend
      const user = auth?.user || {};
      if (!user?.id) throw new Error('Missing user id for payment');
      const paymentReq = {
        orderId,
        userId: user?.id,
        amount,
        currency: 'INR',
        customerEmail: user?.email,
        customerName: user?.name,
      };
      const paymentRes = await paymentAPI.createPaymentOrder(paymentReq);
      const razorpayOrderId = paymentRes.data?.orderId;

      // 3) Load Razorpay and open checkout
      const ok = await loadRazorpay();
      if (!ok) throw new Error('Failed to load Razorpay');

      const rzpKey = process.env.REACT_APP_RAZORPAY_KEY_ID;
      if (!rzpKey) throw new Error('Missing REACT_APP_RAZORPAY_KEY_ID');

      await new Promise((resolve, reject) => {
        const options = {
          key: rzpKey,
          amount: Math.round(Number(amount) * 100),
          currency: 'INR',
          name: 'E‑Commerce',
          description: `Order #${orderId}`,
          order_id: razorpayOrderId,
          prefill: {
            name: user?.name || '',
            email: user?.email || '',
          },
          notes: { orderId: String(orderId) },
          theme: { color: '#0B57D0' },
          handler: async function (response) {
            try {
              await paymentAPI.verifyPayment({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              await orderAPI.updateOrderStatus(orderId, { status: 'CONFIRMED' });
              // Refresh orders immediately so history reflects the change
              const uid = user?.id;
              dispatch(fetchOrders(uid ? { userId: uid, size: 50, sort: 'orderDate,desc' } : { size: 50, sort: 'orderDate,desc' }));
              dispatch(showSnackbar({ message: 'Payment successful. Order confirmed.', severity: 'success' }));
              // Redirect to confirmation page
              navigate(`/orders/confirmation/${orderId}`);
              resolve(true);
            } catch (err) {
              reject(err);
            }
          },
          modal: {
            ondismiss: async () => {
              dispatch(showSnackbar({ message: 'Payment cancelled', severity: 'warning' }));
              reject(new Error('Payment cancelled'));
            },
          },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      });
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  return (
    <Box sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Checkout
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>Shipping Address</Typography>
            <TextField
              fullWidth
              placeholder="House no, Street, City, State, PIN"
              minRows={4}
              multiline
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </Paper>
        </Grid>
        <Grid item xs={12} md={5}>
          <Paper variant="outlined" sx={{ p: 2, position: 'sticky', top: 8 }}>
            <Typography variant="h6" gutterBottom>Payment</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Cash on Delivery (sample)</Typography>
            <Divider sx={{ mb: 2 }} />
            <Button fullWidth onClick={handlePlaceOrder} disabled={isLoading || !address.trim()}>
              {isLoading ? <CircularProgress size={20} color="inherit" /> : 'Place Order'}
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CheckoutPage;
