import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { orderAPI } from '../../services/api';

export const submitOrderFromCart = createAsyncThunk(
  'orders/submitOrderFromCart',
  async (shippingAddress, { rejectWithValue }) => {
    try {
      const res = await orderAPI.createOrderFromCart(shippingAddress);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to place order');
    }
  }
);

export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async (params, { rejectWithValue }) => {
    try {
      const res = await orderAPI.getOrders(params);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch orders');
    }
  }
);

const initialState = {
  orders: [],
  currentOrder: null,
  isLoading: false,
  error: null,
  pagination: {
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
  },
};

const orderSlice = createSlice({
  name: 'orders',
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
    builder
      .addCase(submitOrderFromCart.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(submitOrderFromCart.fulfilled, (state, action) => { state.isLoading = false; state.currentOrder = action.payload; })
      .addCase(submitOrderFromCart.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })
      .addCase(fetchOrders.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        const data = action.payload;
        state.orders = Array.isArray(data) ? data : (data?.content || []);
        state.pagination = Array.isArray(data)
          ? { ...state.pagination, totalElements: data.length, totalPages: 1, page: 0 }
          : {
              page: data?.number ?? 0,
              size: data?.size ?? 10,
              totalElements: data?.totalElements ?? (Array.isArray(data?.content) ? data.content.length : 0),
              totalPages: data?.totalPages ?? 1,
            };
      })
      .addCase(fetchOrders.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; });
  }
});

export const { setLoading, setError, clearError } = orderSlice.actions;
export default orderSlice.reducer;
