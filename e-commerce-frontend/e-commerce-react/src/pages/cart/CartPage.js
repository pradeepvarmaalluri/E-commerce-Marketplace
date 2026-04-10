import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Typography, IconButton, TextField, Divider, Button, CircularProgress, Paper, Avatar, Chip, Collapse, FormControlLabel, Checkbox, Select, MenuItem, Tooltip, Grid, Accordion, AccordionSummary, AccordionDetails, Radio, RadioGroup, FormControl, FormLabel } from '@mui/material';
import { Delete as DeleteIcon, Add as AddIcon, Remove as RemoveIcon, ArrowBack as ArrowBackIcon, LocalOffer as LocalOfferIcon, ShoppingCartCheckout as CheckoutIcon, LocationOn as LocationIcon, ExpandMore as ExpandMoreIcon, CreditCard as CreditCardIcon, AccountBalance as AccountBalanceIcon, Payment as PaymentIcon } from '@mui/icons-material';
import { fetchCart, updateCartItem, removeFromCart, clearCart, applyCoupon, removeCoupon } from '../../store/slices/cartSlice';
import { discountAPI, paymentAPI, orderAPI } from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { showSnackbar } from '../../store/slices/uiSlice';
import { submitOrderFromCart, fetchOrders } from '../../store/slices/orderSlice';

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, subtotal, discount, total, appliedCouponCode, isLoading } = useSelector((s) => s.cart);
  const auth = useSelector((s) => s.auth || {});
  const [suggestions, setSuggestions] = useState([]);
  const [checking, setChecking] = useState(false);
  const [couponOpen, setCouponOpen] = useState(false);
  const [deliveryOpen, setDeliveryOpen] = useState(false);
  const [contactless, setContactless] = useState(false);
  const [deliveryWindow, setDeliveryWindow] = useState('ANYTIME');
  const [address, setAddress] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  
  // Fixed fees
  const deliveryFee = 49;
  const platformFee = 9;
  
  // Calculate total with fees
  const totalWithFees = useMemo(() => {
    const subtotalValue = Number(subtotal) || 0;
    const discountValue = Number(discount) || 0;
    return subtotalValue - discountValue + deliveryFee + platformFee;
  }, [subtotal, discount]);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  // Best-effort: if a code is typed, look it up by code to show details before apply
  const previewCoupon = async (code) => {
    if (!code) { setSuggestions([]); return; }
    try {
      setChecking(true);
      const res = await discountAPI.getCouponByCode(code);
      const c = res.data;
      if (c && c.code) setSuggestions([c]); else setSuggestions([]);
    } catch (_) {
      setSuggestions([]);
    } finally {
      setChecking(false);
    }
  };

  const handleQtyChange = (productId, nextQty) => {
    const qty = Math.max(0, Number(nextQty) || 0);
    dispatch(updateCartItem({ productId, quantity: qty }))
      .unwrap()
      .catch((e) => dispatch(showSnackbar({ message: String(e), severity: 'error' })));
  };

  const handleRemove = (productId) => {
    dispatch(removeFromCart(productId))
      .unwrap()
      .then(() => {
        dispatch(showSnackbar({ message: 'Removed from cart', severity: 'info' }));
        // Refetch cart to ensure state is updated correctly
        dispatch(fetchCart());
      })
      .catch((e) => dispatch(showSnackbar({ message: String(e), severity: 'error' })));
  };

  const handleApplyCoupon = (code) => {
    if (!code) return;
    dispatch(applyCoupon(code))
      .unwrap()
      .then(() => dispatch(showSnackbar({ message: 'Coupon applied', severity: 'success' })))
      .catch((e) => dispatch(showSnackbar({ message: String(e), severity: 'error' })));
  };

  const handleRemoveCoupon = () => {
    dispatch(removeCoupon())
      .unwrap()
      .then(() => dispatch(showSnackbar({ message: 'Coupon removed', severity: 'info' })))
      .catch((e) => dispatch(showSnackbar({ message: String(e), severity: 'error' })));
  };

  const handleClear = () => {
    dispatch(clearCart())
      .unwrap()
      .then(() => dispatch(showSnackbar({ message: 'Cart cleared', severity: 'info' })));
  };

  // Navigate to product details
  const handleProductClick = (productId) => {
    navigate(`/products/${productId}`);
  };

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
    if (!address.trim()) {
      dispatch(showSnackbar({ message: 'Please enter a shipping address', severity: 'warning' }));
      return;
    }

    try {
      setIsProcessingPayment(true);
      // 1) Create order from cart (PENDING)
      const created = await dispatch(submitOrderFromCart(address)).unwrap();
      const orderId = created?.id;
      // Use totalWithFees instead of total
      const amount = Number(totalWithFees || 0);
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
          theme: { color: '#FF9800' },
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
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const couponInputId = 'coupon-input';
  const itemsCount = Array.isArray(items) ? items.reduce((n, it) => n + (Number(it.quantity) || 0), 0) : 0;
  const isEmpty = !items || items.length === 0;

  return (
    <Box sx={{ py: 1, display: 'flex', flexDirection: 'column' }}>
      {isLoading && (
        <Box display="flex" alignItems="center" gap={1} mb={2}><CircularProgress size={20} /> <Typography variant="body2">Loading…</Typography></Box>
      )}

      <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: '2fr 1fr' }} gap={{ xs: 'var(--space-md)', md: 'var(--space-lg)' }} sx={{ flex: 1 }}>
        {/* Left Column - Full height with scrollable content */}
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Paper 
            sx={{ 
              p: 'var(--space-md)', 
              borderRadius: 'var(--radius-sm)', 
              backgroundColor: 'var(--background-color)',
              flex: 1,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              border: 'none',
              boxShadow: 'none',
              scrollbarWidth: 'none', // Hide scrollbar for Firefox
              msOverflowStyle: 'none', // Hide scrollbar for IE/Edge
              '&::-webkit-scrollbar': { display: 'none' } // Hide scrollbar for Webkit browsers
            }}
          >
            {isEmpty ? (
              <Box className="ds-flex-center" sx={{ minHeight: 240, flexDirection: 'column', gap: 'var(--space-sm)' }}>
                <CheckoutIcon sx={{ fontSize: 48, color: 'var(--text-muted)' }} />
                <Typography variant="h6" sx={{ color: 'var(--text-secondary)' }}>Your cart is empty</Typography>
                <Button variant="contained" onClick={() => navigate('/products')}>Browse Items</Button>
              </Box>
            ) : (
              <>
                <Typography variant="h5" sx={{ fontWeight: 'var(--font-weight-bold)', mb: 2 }}>Shopping Cart</Typography>
                {items.map((it) => {
                  const lineTotal = (Number(it.price) || 0) * (Number(it.quantity) || 0);
                  const atMin = (Number(it.quantity) || 0) <= 1;
                  const stockWarning = it.stock !== undefined && Number(it.quantity) > Number(it.stock);
                  const outOfStock = it.inStock === false || Number(it.stock) === 0;
                  return (
                    <Box key={it.productId} sx={{ display: 'grid', gridTemplateColumns: { xs: 'auto 1fr auto', sm: 'auto 1fr auto' }, alignItems: 'center', gap: 'var(--space-md)', py: 'var(--space-sm)' }} >
                      {/* Product image with navigation */}
                      <Box 
                        onClick={() => handleProductClick(it.productId)} 
                        sx={{ cursor: 'pointer', '&:hover': { opacity: 0.8 } }}
                      >
                        <Avatar 
                          variant="square" 
                          src={it.productImage || ''} 
                          alt={it.productName} 
                          sx={{ 
                            width: 96, 
                            height: 96, 
                            borderRadius: 'var(--radius-sm)', 
                            backgroundColor: 'var(--surface-color)',
                            transition: 'opacity 0.2s'
                          }} 
                        />
                      </Box>
                      <Box>
                        {/* Product name with navigation */}
                        <Typography 
                          onClick={() => handleProductClick(it.productId)} 
                          sx={{ 
                            fontWeight: 'var(--font-weight-bold)', 
                            color: 'var(--text-primary)',
                            cursor: 'pointer',
                            '&:hover': { textDecoration: 'underline', color: '#fc8019' },
                            transition: 'color 0.2s, text-decoration 0.2s'
                          }}
                        >
                          {it.productName}
                        </Typography>
                        {it.description && (
                          <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }} noWrap>{it.description}</Typography>
                        )}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', mt: 'var(--space-xs)' }}>
                          <Chip size="small" label={`₹${it.price}`} sx={{ fontWeight: 'var(--font-weight-medium)' }} />
                          <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>Subtotal: ₹{lineTotal.toFixed(2)}</Typography>
                        </Box>
                        {(stockWarning || outOfStock) && (
                          <Typography variant="caption" sx={{ color: stockWarning ? 'var(--warning-color)' : 'var(--error-color)' }}>
                            {outOfStock ? 'Out of stock' : 'Selected quantity exceeds available stock'}
                          </Typography>
                        )}
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                        <Tooltip title="Decrease quantity">
                          <span>
                            <IconButton size="small" onClick={() => handleQtyChange(it.productId, (Number(it.quantity) || 0) - 1)} disabled={atMin} sx={{ color: '' }}>
                              <RemoveIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <TextField size="small" type="text" value={it.quantity} onChange={(e) => handleQtyChange(it.productId, e.target.value)} inputProps={{ min: 1, style: { width: 56, textAlign: 'center' } }} />
                        <Tooltip title="Increase quantity">
                          <IconButton size="small" onClick={() => handleQtyChange(it.productId, (Number(it.quantity) || 0) + 1)} sx={{ color: '' }}>
                            <AddIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Remove from cart">
                          <IconButton size="small" color="error" onClick={() => handleRemove(it.productId)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                      <Divider sx={{ gridColumn: '1 / -1' }} />
                    </Box>
                  );
                })}
                
                {/* Shipping Address Section */}
                <Paper 
                  variant="outlined" 
                  sx={{ 
                    p: 2, 
                    mt: 3, 
                    mb: 2, 
                    backgroundColor: 'white',
                    borderRadius: 'var(--radius-sm)',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <LocationIcon sx={{ color: '#fc8019' }} />
                    <Typography variant="h6">Shipping Address</Typography>
                  </Box>
                  <TextField
                    fullWidth
                    placeholder="House no, Street, City, State, PIN"
                    minRows={2}
                    multiline
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    sx={{ mb: 2 }}
                  />
                </Paper>
              </>
            )}
          </Paper>
        </Box>

        {/* Summary with Coupon and Delivery Options */}
        <Paper 
          sx={{ 
            p: 'var(--space-md)', 
            borderRadius: 'var(--radius-sm)', 
            display: 'flex', 
            flexDirection: 'column',
            backgroundColor: 'white',
            overflow: 'hidden', // Hide overflow for the entire paper
            border: 'none' // Remove border
          }}
        >
          <Box sx={{ 
            flex: 1, 
            overflowY: 'auto', 
            scrollbarWidth: 'none', // Hide scrollbar for Firefox
            msOverflowStyle: 'none', // Hide scrollbar for IE/Edge
            '&::-webkit-scrollbar': { display: 'none' } // Hide scrollbar for Webkit browsers
          }}>
            <Typography variant="h6" sx={{ fontWeight: 'var(--font-weight-bold)', mb: 'var(--space-sm)' }}>Order Summary</Typography>
            <Divider sx={{ mb: 'var(--space-sm)' }} />
            
            {/* Display all items instead of just count */}
            <Box sx={{ display: 'grid', rowGap: 'var(--space-sm)', mb: 'var(--space-sm)' }}>
              {items.map((it) => {
                const lineTotal = (Number(it.price) || 0) * (Number(it.quantity) || 0);
                return (
                  <Box key={it.productId} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          fontWeight: 'var(--font-weight-small)',
                          cursor: 'pointer',
                          '&:hover': { textDecoration: 'underline', color: '#fc8019' },
                          transition: 'color 0.2s, text-decoration 0.2s'
                        }}
                        onClick={() => handleProductClick(it.productId)}
                      >
                        {it.productName} 
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>
                        ₹{it.price} × {it.quantity}
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 'var(--font-weight-medium)' }}>
                      ₹{lineTotal.toFixed(2)}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
            
            <Divider sx={{ my: 'var(--space-sm)' }} />
            
            <Box sx={{ display: 'grid', rowGap: 'var(--space-sm)' }}>
              <Box className="ds-flex-between">
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>Subtotal</Typography>
                <Typography variant="body2" sx={{ fontWeight: 'var(--font-weight-medium)' }}>
                  ₹{subtotal?.toFixed?.(2) || subtotal || 0}
                </Typography>
              </Box>
              {typeof discount === 'number' && discount > 0 && (
                <Box className="ds-flex-between">
                  <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>Discounts</Typography>
                  <Typography variant="body2" sx={{ color: 'var(--success-color)' }}>
                    - ₹{discount?.toFixed?.(2) || discount}
                  </Typography>
                </Box>
              )}
              <Box className="ds-flex-between">
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>Delivery Fee</Typography>
                <Typography variant="body2" sx={{ fontWeight: 'var(--font-weight-medium)' }}>
                  ₹{deliveryFee.toFixed(2)}
                </Typography>
              </Box>
              <Box className="ds-flex-between">
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>Platform Fee</Typography>
                <Typography variant="body2" sx={{ fontWeight: 'var(--font-weight-medium)' }}>
                  ₹{platformFee.toFixed(2)}
                </Typography>
              </Box>
            </Box>
            
            {/* Coupons Section */}
            <Box sx={{ mt: 'var(--space-md)' }}>
              <Box className="ds-flex-between" sx={{ cursor: 'pointer' }} onClick={() => setCouponOpen((v) => !v)}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                  <Typography sx={{ fontWeight: 'var(--font-weight-bold)' }}>Apply Coupon</Typography>
                </Box>
                <ExpandMoreIcon 
                  sx={{ 
                    color: '#fc8019',
                    transform: couponOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s ease'
                  }} 
                />
              </Box>
              <Collapse in={couponOpen}>
                <Divider sx={{ my: 'var(--space-sm)' }} />
                <Box display="flex" gap={1} mb={1}>
                  <TextField id={couponInputId} size="small" fullWidth placeholder="Enter coupon code" defaultValue={appliedCouponCode || ''} onChange={(e) => previewCoupon(e.target.value)} />
                  <Button variant="outlined" onClick={() => handleApplyCoupon(document.getElementById(couponInputId)?.value)} sx={{ color: '#fc8019', borderColor: '#fc8019' }}>
                    {checking ? <CircularProgress size={18} color="inherit" /> : 'Apply'}
                  </Button>
                </Box>
                {!!suggestions.length && (
                  <Box sx={{ mb: 2 }}>
                    {suggestions.map((c) => (
                      <Paper key={c.code} variant="outlined" sx={{ p: 1, mb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box>
                          <Typography variant="body2" fontWeight={700}>{c.code}</Typography>
                          <Typography variant="caption" color="text.secondary">{c.discount?.description || 'Coupon available'}</Typography>
                        </Box>
                        <Button size="small" onClick={() => handleApplyCoupon(c.code)} sx={{ color: '#fc8019' }}>Apply</Button>
                      </Paper>
                    ))}
                  </Box>
                )}
                {appliedCouponCode && (
                  <Chip label={`Applied: ${appliedCouponCode}`} onDelete={handleRemoveCoupon} color="success" variant="filled" sx={{ fontWeight: 'var(--font-weight-medium)' }} />
                )}
              </Collapse>
            </Box>
            
            {/* Delivery Options Section */}
            <Box sx={{ mt: 'var(--space-md)' }}>
              <Box className="ds-flex-between" sx={{ cursor: 'pointer' }} onClick={() => setDeliveryOpen((v) => !v)}>
                <Typography sx={{ fontWeight: 'var(--font-weight-bold)' }}>Delivery options</Typography>
                <ExpandMoreIcon 
                  sx={{ 
                    color: '#fc8019',
                    transform: deliveryOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s ease'
                  }} 
                />
              </Box>
              <Collapse in={deliveryOpen}>
                <Divider sx={{ my: 'var(--space-sm)' }} />
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 'var(--space-md)' }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>Preferred time window</Typography>
                    <Select fullWidth size="small" value={deliveryWindow} onChange={(e) => setDeliveryWindow(e.target.value)}>
                      <MenuItem value="ANYTIME">Anytime</MenuItem>
                      <MenuItem value="MORNING">Morning (8am - 12pm)</MenuItem>
                      <MenuItem value="AFTERNOON">Afternoon (12pm - 4pm)</MenuItem>
                      <MenuItem value="EVENING">Evening (4pm - 8pm)</MenuItem>
                    </Select>
                  </Box>
                  <Box>
                    <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>Delivery notes</Typography>
                    <TextField fullWidth size="small" placeholder="Add instructions for the delivery partner" />
                  </Box>
                </Box>
                <FormControlLabel 
                  control={<Checkbox checked={contactless} onChange={(e) => setContactless(e.target.checked)} sx={{ color: '#fc8019', '&.Mui-checked': { color: '#fc8019' } }} />} 
                  label={<Typography variant="body2">Contactless delivery</Typography>} 
                  sx={{ mt: 'var(--space-sm)' }} 
                />
              </Collapse>
            </Box>
            
            {/* Payment Options Section */}
            <Box sx={{ mt: 'var(--space-md)' }}>
              <Box className="ds-flex-between" sx={{ cursor: 'pointer' }} onClick={() => setShowCheckout((v) => !v)}>
                <Typography sx={{ fontWeight: 'var(--font-weight-bold)' }}>Payment Options</Typography>
                <ExpandMoreIcon 
                  sx={{ 
                    color: '#fc8019',
                    transform: showCheckout ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s ease'
                  }} 
                />
              </Box>
              <Collapse in={showCheckout}>
                <Divider sx={{ my: 'var(--space-sm)' }} />
                <FormControl component="fieldset">
                  <RadioGroup value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                    <FormControlLabel 
                      value="razorpay" 
                      control={<Radio sx={{ color: '#fc8019', '&.Mui-checked': { color: '#fc8019' } }} />} 
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <PaymentIcon sx={{ color: '#fc8019' }} />
                          <Typography>Razorpay (All Payment Methods)</Typography>
                        </Box>
                      } 
                    />
                    <FormControlLabel 
                      value="credit" 
                      control={<Radio sx={{ color: '#fc8019', '&.Mui-checked': { color: '#fc8019' } }} />} 
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <CreditCardIcon sx={{ color: '#fc8019' }} />
                          <Typography>Credit Card</Typography>
                        </Box>
                      } 
                    />
                    <FormControlLabel 
                      value="debit" 
                      control={<Radio sx={{ color: '#fc8019', '&.Mui-checked': { color: '#fc8019' } }} />} 
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <CreditCardIcon sx={{ color: '#fc8019' }} />
                          <Typography>Debit Card</Typography>
                        </Box>
                      } 
                    />
                    <FormControlLabel 
                      value="netbanking" 
                      control={<Radio sx={{ color: '#fc8019', '&.Mui-checked': { color: '#fc8019' } }} />} 
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <AccountBalanceIcon sx={{ color: '#fc8019' }} />
                          <Typography>Net Banking</Typography>
                        </Box>
                      } 
                    />
                    <FormControlLabel 
                      value="upi" 
                      control={<Radio sx={{ color: '#fc8019', '&.Mui-checked': { color: '#fc8019' } }} />} 
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <PaymentIcon sx={{ color: '#fc8019' }} />
                          <Typography>UPI</Typography>
                        </Box>
                      } 
                    />
                    <FormControlLabel 
                      value="cod" 
                      control={<Radio sx={{ color: '#fc8019', '&.Mui-checked': { color: '#fc8019' } }} />} 
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <CheckoutIcon sx={{ color: '#fc8019' }} />
                          <Typography>Cash on Delivery</Typography>
                        </Box>
                      } 
                    />
                  </RadioGroup>
                </FormControl>
              </Collapse>
            </Box>
            
            {/* Total and Place Order Button - Now Scrollable */}
            <Divider sx={{ my: 'var(--space-md)', borderStyle: 'dotted' }} />
            <Box className="ds-flex-between" sx={{ mb: 'var(--space-md)' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 'var(--font-weight-bold)' }}>Total</Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 'var(--font-weight-bold)' }}>
                ₹{totalWithFees.toFixed(2)}
              </Typography>
            </Box>
            <Button 
              fullWidth 
              sx={{ 
                mt: 'var(--space-md)', 
                backgroundColor: '#fc8019', 
                color: 'white',
                '&:hover': {
                  backgroundColor: '#e6730a',
                }
              }} 
              onClick={handlePlaceOrder} 
              disabled={isEmpty || isProcessingPayment || !address.trim()} 
              startIcon={isProcessingPayment ? <CircularProgress size={20} color="inherit" /> : <CheckoutIcon />}
            >
              {isProcessingPayment ? 'Processing...' : 'Place Order'}
            </Button>
          </Box>
        </Paper>
      </Box>

      {/* Mobile bottom bar */}
      {!isEmpty && (
        <Box sx={{ display: { xs: 'flex', md: 'none' }, position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 'var(--z-fixed)', backgroundColor: 'var(--background-color)', borderTop: '1px solid var(--border-color)', p: 'var(--space-sm)', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="caption" sx={{ color: 'var(--text-secondary)' }}>Total</Typography>
            <Typography sx={{ fontWeight: 'var(--font-weight-bold)' }}>
              ₹{totalWithFees.toFixed(2)}
            </Typography>
          </Box>
          <Button 
            onClick={handlePlaceOrder}
            disabled={isProcessingPayment || !address.trim()}
            startIcon={isProcessingPayment ? <CircularProgress size={20} color="inherit" /> : <CheckoutIcon />}
            sx={{ 
              backgroundColor: '#fc8019', 
              color: 'white',
              '&:hover': {
                backgroundColor: '#e6730a',
              }
            }}
          >
            {isProcessingPayment ? 'Processing...' : 'Place Order'}
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default CartPage;