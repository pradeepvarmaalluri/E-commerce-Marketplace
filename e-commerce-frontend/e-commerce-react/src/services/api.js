import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Unwrap backend ApiResponse { success, message, data }
api.interceptors.response.use(
  (response) => {
    const payload = response?.data;
    if (
      payload &&
      typeof payload === 'object' &&
      Object.prototype.hasOwnProperty.call(payload, 'success') &&
      Object.prototype.hasOwnProperty.call(payload, 'data')
    ) {
      return { ...response, data: payload.data, __message: payload.message, __success: payload.success };
    }
    return response;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/users/login', credentials),
  register: (userData) => api.post('/users/register', userData),
  registerSeller: (sellerData) => api.post('/users/register/seller', sellerData),
  verifyOtp: (data) => api.post('/users/verify-otp', data),
  resendOtp: (data) => api.post('/users/resend-otp', data),
  getCurrentUser: () => api.get('/users/me'),
  updateProfile: (userData) => api.put('/users/me', userData),
  changePassword: (payload) => api.post('/users/me/change-password', payload),
  requestEmailChange: (payload) => api.post('/users/me/email-change/request', payload),
  confirmEmailChange: (payload) => api.post('/users/me/email-change/confirm', payload),
};

export const userAPI = {
  getUsers: (params) => api.get('/users', { params }),
  getUserById: (id) => api.get(`/users/${id}`),
  updateUserRole: (userId, role) => api.put(`/users/${userId}/role`, null, { params: { role } }),
  getPendingSellers: () => api.get('/users/sellers/pending'),
  approveSeller: (data) => api.post('/users/seller/approve', data),
  rejectSeller: (data) => api.post('/users/seller/approve', data),
  exportUsersCsv: () => api.get('/users/export/csv', { responseType: 'blob' }),
  exportUsersPdf: () => api.get('/users/export/pdf', { responseType: 'blob' }),
};

export const categoryAPI = {
  getCategories: () => api.get('/categories'),
  getCategoryById: (id) => api.get(`/categories/${id}`),
  createCategory: (categoryData) => api.post('/categories', categoryData),
  updateCategory: (id, categoryData) => api.put(`/categories/${id}`, categoryData),
  deleteCategory: (id) => api.delete(`/categories/${id}`),
  getCategoryTree: () => api.get('/categories/tree'),
  getCategoryTreeByParent: (parentId) => api.get(`/categories/tree/${parentId}`),
  getRootCategories: () => api.get('/categories/root'),
};

export const productAPI = {
  getProducts: (params) => api.get('/products', { params }),
  getProductById: (id) => api.get(`/products/${id}`),
  getRecommendations: (id) => api.get(`/products/${id}/recommendations`),
  getPersonalized: (limit = 10) => api.get(`/products/personalized`, { params: { limit } }),
  createProduct: (productData) => api.post('/products', productData),
  // Seller-scoped endpoints per backend
  updateProduct: (id, productData) => api.put(`/products/seller/products/${id}`, productData),
  deleteProduct: (id) => api.delete(`/products/seller/products/${id}`),
  exportProductsCsv: (categoryId) => api.get('/products/export/csv', { params: { categoryId }, responseType: 'blob' }),
  exportProductsPdf: (categoryId) => api.get('/products/export/pdf', { params: { categoryId }, responseType: 'blob' }),
  exportProductsTemplate: () => api.get('/products/import/template', { responseType: 'blob' }),
  importProductsCsv: (formData) => api.post('/products/import/csv', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  // Seller inventory
  getSellerProducts: () => api.get('/products/seller/products'),
  updateSellerProduct: (productId, productData) => api.put(`/products/seller/products/${productId}`, productData),
  deleteSellerProduct: (productId) => api.delete(`/products/seller/products/${productId}`),
  // Wishlist
  addToWishlist: (productId) => api.post('/products/wishlist/add', null, { params: { productId } }),
  getWishlist: () => api.get('/products/wishlist'),
  removeFromWishlist: (productId) => api.delete('/products/wishlist/remove', { params: { productId } }),
  isInWishlist: (productId) => api.get('/products/wishlist/check', { params: { productId } }),
  // Inventory collections
  getAvailableProducts: () => api.get('/products/inventory/available'),
  getLowStockProducts: (threshold = 5) => api.get('/products/inventory/low-stock', { params: { threshold } }),
  // Category-wise product endpoints
  getProductsByCategory: (categoryId, params = {}) => api.get(`/products/category/${categoryId}`, { params }),
  getFeaturedProductsByCategory: (categoryId, limit = 8) => api.get(`/products/category/${categoryId}/featured`, { params: { limit } }),
  getNewArrivalsByCategory: (categoryId, limit = 8) => api.get(`/products/category/${categoryId}/new-arrivals`, { params: { limit } }),
  getTopRatedProductsByCategory: (categoryId, limit = 8) => api.get(`/products/category/${categoryId}/top-rated`, { params: { limit } }),
  getFeaturedProductsByAllCategories: (limitPerCategory = 4) => api.get('/products/categories/featured', { params: { limitPerCategory } }),
  getTrendingProductsByAllCategories: (limitPerCategory = 4) => api.get('/products/categories/trending', { params: { limitPerCategory } }),
};

export const orderAPI = {
  createOrder: (orderData) => api.post('/orders', orderData),
  createOrderFromCart: (shippingAddress) => api.post('/orders/from-cart', null, { params: { shippingAddress } }),
  getOrders: (params) => api.get('/orders', { params }),
  // Seller scoped orders
  getOrdersBySeller: (sellerId, params) => api.get(`/orders/seller/${sellerId}`, { params }),
  getOrderStatsForSeller: (sellerId) => api.get(`/orders/seller/${sellerId}/stats`),
  getOrderById: (id) => api.get(`/orders/${id}`),
  updateOrderStatus: (id, body) => api.put(`/orders/${id}/status`, body),
  cancelOrder: (id) => api.put(`/orders/${id}/cancel`),
  hasPurchased: (productId) => api.get('/orders/has-purchased', { params: { productId } }),
  requestReturn: (orderId, returnData) => api.post(`/orders/${orderId}/returns`, returnData),
  getSellerReturns: (params) => api.get('/returns/seller', { params }),
  approveReturn: (returnId) => api.put(`/returns/${returnId}/approve`),
  rejectReturn: (returnId) => api.put(`/returns/${returnId}/reject`),
  // Export endpoints
  exportOrdersToCsv: () => api.get('/orders/export/csv', { responseType: 'blob' }),
  exportOrdersPdf: () => api.get('/orders/export/pdf', { responseType: 'blob' }),
};

// Return and Refund API
export const returnAPI = {
  // Buyer endpoints
  requestReturn: (orderId, returnData) => api.post(`/orders/${orderId}/returns`, returnData),
  getBuyerReturns: (params) => api.get('/returns/buyer', { params }),
  
  // Seller endpoints
  getSellerReturns: (params) => api.get('/returns/seller', { params }),
  approveReturn: (returnId) => api.put(`/returns/${returnId}/approve`),
  rejectReturn: (returnId, reason) => api.put(`/returns/${returnId}/reject`, null, { params: { reason } }),
  processReturn: (returnId, condition) => api.put(`/returns/${returnId}/process`, { condition }),
  
  // Admin endpoints
  getAllReturns: (params) => api.get('/returns', { params }),
  getReturnById: (returnId) => api.get(`/returns/${returnId}`),
};

export const paymentAPI = {
  createPaymentOrder: (paymentData) => api.post('/payments/create-order', paymentData),
  verifyPayment: (verificationData) => api.post('/payments/verify', verificationData),
  // Payment history by user per backend
  getPaymentsByUser: (userId) => api.get(`/payments/user/${userId}`),
  getInvoice: (paymentId) => api.get(`/payments/${paymentId}/invoice`),
  // Seller payment stats
  getPaymentStatsForSeller: (sellerId) => api.get(`/payments/seller/${sellerId}/stats`),
  // Payment exports
  exportPaymentsPdf: () => api.get('/payments/export/pdf', { responseType: 'blob' }),
  downloadInvoicePdf: (orderId) => api.get(`/payments/order/${orderId}/invoice/pdf`, { responseType: 'blob' }),
};

export const reviewAPI = {
  // Backend expects query param ?productId=
  getReviews: (productId, params) => api.get(`/reviews`, { params: { productId, ...(params || {}) } }),
  createReview: (reviewData) => api.post('/reviews', reviewData),
  updateReview: (id, reviewData) => api.put(`/reviews/${id}`, reviewData),
  deleteReview: (id) => api.delete(`/reviews/${id}`),
  getReviewsByUser: (userId) => api.get(`/reviews/user/${userId}`),
  getProductRating: (productId) => api.get(`/reviews/product/${productId}/rating`),
  canReview: (productId) => api.get('/reviews/can-review', { params: { productId } }),
};

export const messagingAPI = {
  // Basic messaging
  sendMessage: (messageData) => api.post('/v1/messages', messageData),
  getMessages: (params) => api.get('/v1/messages', { params }),
  getConversation: (recipientId, params) => api.get(`/v1/messages/conversation/${recipientId}`, { params }),
  getFullConversation: (recipientId) => api.get(`/v1/messages/conversation/${recipientId}/full`),
  markAsRead: (messageId) => api.put(`/v1/messages/${messageId}/read`),
  markConversationAsRead: (partnerId) => api.put(`/v1/messages/partners/${partnerId}/read`),
  getUnreadMessages: () => api.get('/v1/messages/unread'),
  getMessageById: (messageId) => api.get(`/v1/messages/${messageId}`),
  
  // Conversation partners
  getConversationPartners: (params) => api.get('/v1/messages/partners', { params }),
  
  // Buyer-Seller specific messaging
  sendBuyerToSeller: (sellerId, messageData) => api.post(`/v1/messages/buyer/${sellerId}`, messageData),
  sendSellerToBuyer: (buyerId, messageData) => api.post(`/v1/messages/seller/${buyerId}`, messageData),
  
  // Buyer-Seller conversations
  getBuyerSellerConversation: (buyerId, sellerId, params) => api.get(`/v1/messages/buyer/${buyerId}/seller/${sellerId}`, { params }),
  getBuyerSellerConversationForOrder: (buyerId, sellerId, orderId, params) => api.get(`/v1/messages/buyer/${buyerId}/seller/${sellerId}/orders/${orderId}`, { params }),
};

export const analyticsAPI = {
  // Seller analytics
  getSellerOverview: ({ from, to, sellerId }) =>
    api.get('/analytics/seller/overview', { params: { from, to, sellerId } }),
  getSellerTimeseries: ({ from, to, sellerId }) =>
    api.get('/analytics/seller/timeseries', { params: { from, to, sellerId } }),

  // Admin analytics
  getAdminOverview: ({ from, to, sellerId, categoryId }) =>
    api.get('/analytics/admin/overview', { params: { from, to, sellerId, categoryId } }),
  getAdminTopProducts: ({ from, to, limit = 10, sellerId }) =>
    api.get('/analytics/admin/top-products', { params: { from, to, limit, sellerId } }),
  getAdminByCategory: ({ from, to, sellerId }) =>
    api.get('/analytics/admin/by-category', { params: { from, to, sellerId } }),
};

export const adminDiscountAPI = {
  activate: (id) => api.post(`/admin/discounts/${id}/activate`),
  deactivate: (id) => api.post(`/admin/discounts/${id}/deactivate`),
  analytics: (id, filter) => api.post(`/admin/discounts/${id}/analytics`, filter || {}),
};

// Discount and Coupon lookups (best-effort; requires gateway route for /api/coupons/**)
export const discountAPI = {
  createDiscount: (payload) => api.post('/discounts', payload),
  listDiscounts: () => api.get('/discounts'),
  getDiscountById: (id) => api.get(`/discounts/${id}`),
  updateDiscount: (id, payload) => api.put(`/discounts/${id}`, payload),
  deleteDiscount: (id) => api.delete(`/discounts/${id}`),
  getDiscountAnalytics: (id) => api.get(`/discounts/${id}/analytics`),

  createCoupon: (payload) => api.post('/coupons', payload),
  listCoupons: () => api.get('/coupons'),
  getCouponById: (id) => api.get(`/coupons/${id}`),
  getCouponByCode: (code) => api.get(`/coupons/${encodeURIComponent(code)}`),
  updateCoupon: (id, payload) => api.put(`/coupons/${id}`, payload),
  deleteCoupon: (id) => api.delete(`/coupons/${id}`),
  recordCouponUsage: (code, usage) => api.post(`/coupons/${encodeURIComponent(code)}/usages`, usage),
};

export const adminCouponAPI = {
  activate: (id) => api.post(`/coupons/${id}/activate`),
  deactivate: (id) => api.post(`/coupons/${id}/deactivate`),
};

export default api;


