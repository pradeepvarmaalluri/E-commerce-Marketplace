import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/products/cart');
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load cart');
    }
  }
);

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await api.post('/products/cart/add', payload);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to add to cart');
    }
  }
);

export const updateCartItem = createAsyncThunk(
  'cart/updateCartItem',
  async ({ productId, quantity }, { rejectWithValue }) => {
    try {
      const res = await api.put('/products/cart/update', null, { params: { productId, quantity } });
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update cart');
    }
  }
);

export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async (productId, { rejectWithValue }) => {
    try {
      const res = await api.delete('/products/cart/remove', { params: { productId } });
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to remove from cart');
    }
  }
);

export const clearCart = createAsyncThunk(
  'cart/clearCart',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.delete('/products/cart/clear');
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to clear cart');
    }
  }
);

export const applyCoupon = createAsyncThunk(
  'cart/applyCoupon',
  async (couponCode, { rejectWithValue }) => {
    try {
      const res = await api.post('/cart/apply-coupon', { couponCode });
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to apply coupon');
    }
  }
);

export const removeCoupon = createAsyncThunk(
  'cart/removeCoupon',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.delete('/cart/remove-coupon');
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to remove coupon');
    }
  }
);

const initialState = {
  items: [],
  totalItems: 0,
  subtotal: 0,
  discount: 0,
  total: 0,
  appliedCouponCode: null,
  isLoading: false,
  error: null,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const fulfilled = (state, action) => {
      state.isLoading = false;
      const cart = action.payload || {};
      // Backend CartDto -> { cartItems, totalAmount, discountAmount, totalAmountAfterDiscount, appliedCouponCode }
      const cartItems = cart.cartItems || cart.items || [];
      state.items = cartItems.map((ci) => ({
        id: ci.id,
        productId: ci.productId,
        productName: ci.productName,
        productImage: ci.productImage,
        quantity: ci.quantity,
        price: Number(ci.price),
      }));
      state.totalItems = state.items.reduce((sum, it) => sum + (Number(it.quantity) || 0), 0);
      state.subtotal = Number(cart.totalAmount ?? cart.subtotal ?? 0);
      state.discount = Number(cart.discountAmount ?? 0);
      state.total = Number(cart.totalAmountAfterDiscount ?? cart.total ?? state.subtotal - state.discount);
      state.appliedCouponCode = cart.appliedCouponCode || null;
    };
    const pending = (state) => { state.isLoading = true; state.error = null; };
    const rejected = (state, action) => { state.isLoading = false; state.error = action.payload; };
    builder
      .addCase(fetchCart.pending, pending)
      .addCase(fetchCart.fulfilled, fulfilled)
      .addCase(fetchCart.rejected, rejected)
      .addCase(addToCart.pending, pending)
      .addCase(addToCart.fulfilled, fulfilled)
      .addCase(addToCart.rejected, rejected)
      .addCase(updateCartItem.pending, pending)
      .addCase(updateCartItem.fulfilled, fulfilled)
      .addCase(updateCartItem.rejected, rejected)
      .addCase(removeFromCart.pending, pending)
      .addCase(removeFromCart.fulfilled, fulfilled)
      .addCase(removeFromCart.rejected, rejected)
      .addCase(clearCart.pending, pending)
      .addCase(clearCart.fulfilled, fulfilled)
      .addCase(clearCart.rejected, rejected)
      .addCase(applyCoupon.pending, pending)
      .addCase(applyCoupon.fulfilled, fulfilled)
      .addCase(applyCoupon.rejected, rejected)
      .addCase(removeCoupon.pending, pending)
      .addCase(removeCoupon.fulfilled, fulfilled)
      .addCase(removeCoupon.rejected, rejected);
  }
});

export const { setLoading, setError, clearError } = cartSlice.actions;
export default cartSlice.reducer;


