import React, { useEffect, useState } from 'react';
import { 
  Box, 
  Paper, 
  Typography, 
  Grid, 
  Card, 
  CardContent, 
  Button, 
  Chip,
  Avatar,
  LinearProgress,
  IconButton,
  Tooltip,
  Divider
} from '@mui/material';
import { 
  Inventory as InventoryIcon, 
  ShoppingCart as OrdersIcon, 
  TrendingUp as AnalyticsIcon,
  Refresh as RefreshIcon,
  AttachMoney as RevenueIcon,
  PendingActions as PendingIcon,
  Store as StoreIcon,
  Chat as ChatIcon,
  TrendingUp as TrendingIcon
} from '@mui/icons-material';
import { authAPI, productAPI, orderAPI } from '../../services/api';
import { showSnackbar } from '../../store/slices/uiSlice';
import { useDispatch } from 'react-redux';

const SellerDashboardPage = () => {
  const dispatch = useDispatch();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0
  });
  const [recentProducts, setRecentProducts] = useState([]);
  const [sellerId, setSellerId] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      if (!sellerId) return;

      // Load seller products
      const productsRes = await productAPI.getSellerProducts();
      const products = productsRes.data || [];
      setRecentProducts(products.slice(0, 5));
      setStats(prev => ({ ...prev, totalProducts: products.length }));

      // Load seller orders directly
      const ordersRes = await orderAPI.getOrdersBySeller(sellerId, { size: 1000, sort: 'orderDate,desc' });
      const orders = Array.isArray(ordersRes.data) ? ordersRes.data : (ordersRes.data?.content || []);

      const confirmedOrders = orders.filter(order => order.status === 'CONFIRMED');
      const pendingOrders = orders.filter(order => order.status === 'PENDING');

      const totalRevenue = confirmedOrders.reduce((sum, order) => {
        const sellerItems = order.orderItems?.filter(item => Number(item.sellerId) === Number(sellerId)) || [];
        const orderRevenue = sellerItems.reduce((itemSum, item) => itemSum + (item.price * item.quantity), 0);
        return sum + orderRevenue;
      }, 0);

      setStats(prev => ({ 
        ...prev, 
        totalOrders: orders.length,
        totalRevenue: totalRevenue,
        pendingOrders: pendingOrders.length
      }));

    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const me = await authAPI.getCurrentUser();
        const id = me.data?.id || me.data?.userId || null;
        setSellerId(id);
      } catch (_) {}
    })();
  }, []);

  useEffect(() => {
    if (sellerId) {
      loadDashboardData();
    }
  }, [sellerId]);

  const StatCard = ({ title, value, icon }) => {
    return (
      <Card 
        sx={{ 
          height: '100%',
          minHeight: '120px',
          width: '100%',
          background: 'var(--background-color)',
          border: '1px solid var(--border-color)',
          borderRadius: '3px',
          boxShadow: 'var(--shadow-sm)',
          transition: 'var(--transition-normal)',
          position: 'relative',
          overflow: 'hidden',
          borderColor: 'var(--primary-color)',
          display: 'flex',
          flexDirection: 'column',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '3px',
            background: 'linear-gradient(90deg, var(--primary-color), var(--primary-light))',
            opacity: 1
          },
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: 'var(--shadow-md)',
            borderColor: 'var(--primary-color)'
          }
        }}
      >
        <CardContent sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', gap: 1, minHeight: 0 }}>
          <Box display="flex" alignItems="center" justifyContent="space-between" sx={{ minHeight: '20px' }}>
            <Typography 
              variant="caption" 
              sx={{ 
                color: 'var(--text-secondary)', 
                fontWeight: 600, 
                textTransform: 'uppercase', 
                letterSpacing: '0.8px',
                fontSize: '0.75rem',
                flex: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {title}
            </Typography>
            <Avatar 
              sx={{ 
                width: 32, 
                height: 32, 
                backgroundColor: 'var(--primary-color)', 
                color: 'white',
                boxShadow: '0 2px 6px rgba(252, 128, 25, 0.25)',
                flexShrink: 0,
                ml: 1
              }}
            >
              {icon}
            </Avatar>
          </Box>
          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', minHeight: '60px' }}>
            <Typography 
              variant="h5" 
              sx={{ 
                color: 'var(--text-primary)', 
                fontWeight: 700, 
                lineHeight: 1.1,
                fontSize: { xs: '1.25rem', sm: '1.4rem', md: '1.6rem' },
                wordBreak: 'break-word',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                width: '100%'
              }}
            >
              {value}
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  };

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, var(--surface-color) 0%, var(--background-color) 100%)',
      py: 3
    }}>
      {/* Modern Header */}
      <Box 
        sx={{ 
          background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%)',
          borderRadius: 'var(--radius-sm)',
          p: 4,
          mb: 4,
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            right: 0,
            width: '200px',
            height: '200px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '50%',
            transform: 'translate(50%, -50%)'
          }
        }}
      >
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="h3" sx={{ fontWeight: 'var(--font-weight-bold)', mb: 1 }}>
              Welcome to Your Store
            </Typography>
            <Typography variant="h6" sx={{ opacity: 0.9, fontWeight: 'var(--font-weight-normal)' }}>
              Manage your products, orders, and grow your business
            </Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={2}>
            <Tooltip title="Refresh Data">
              <IconButton 
                onClick={loadDashboardData}
                disabled={loading}
                sx={{ 
                  color: 'white',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.3)'
                  }
                }}
              >
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            <Avatar sx={{ width: 48, height: 48, backgroundColor: 'rgba(255, 255, 255, 0.2)' }}>
              <StoreIcon />
            </Avatar>
          </Box>
        </Box>
        {loading && (
          <LinearProgress 
            sx={{ 
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              '& .MuiLinearProgress-bar': {
                backgroundColor: 'white'
              }
            }} 
          />
        )}
      </Box>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Products"
            value={stats.totalProducts}
            icon={<InventoryIcon sx={{ fontSize: 28 }} />}
            color="primary"
            gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
            trend="+12% this month"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Orders"
            value={stats.totalOrders}
            icon={<OrdersIcon sx={{ fontSize: 28 }} />}
            color="success"
            gradient="linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
            trend="+8% this week"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Revenue"
            value={`₹${stats.totalRevenue.toLocaleString()}`}
            icon={<RevenueIcon sx={{ fontSize: 28 }} />}
            color="warning"
            gradient="linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
            trend="+15% this month"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Pending Orders"
            value={stats.pendingOrders}
            icon={<PendingIcon sx={{ fontSize: 28 }} />}
            color="error"
            gradient="linear-gradient(135deg, #fa709a 0%, #fee140 100%)"
          />
        </Grid>
      </Grid>

      {/* Main Content Grid */}
      <Grid container spacing={3}>
        {/* Recent Products Section */}
        <Grid item xs={12} md={8}>
          <Card 
            sx={{ 
              height: '100%',
              background: 'var(--background-color)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              boxShadow: 'var(--shadow-sm)',
              transition: 'var(--transition-normal)',
              '&:hover': {
                boxShadow: 'var(--shadow-md)'
              }
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 'var(--font-weight-bold)', color: 'var(--text-primary)' }}>
                    Recent Products
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                    Your latest product listings
                  </Typography>
                </Box>
                <Button 
                  variant="contained"
                  startIcon={<InventoryIcon />}
                  href="/seller/inventory"
                  sx={{
                    backgroundColor: 'var(--primary-color)',
                    '&:hover': {
                      backgroundColor: 'var(--primary-dark)'
                    }
                  }}
                >
                  Manage Products
                </Button>
              </Box>
              
              {recentProducts.length === 0 ? (
                <Box 
                  display="flex" 
                  flexDirection="column" 
                  alignItems="center" 
                  justifyContent="center" 
                  py={6}
                  sx={{ 
                    background: 'var(--surface-color)',
                    borderRadius: 'var(--radius-sm)',
                    border: '2px dashed var(--border-color)'
                  }}
                >
                  <InventoryIcon sx={{ fontSize: 48, color: 'var(--text-muted)', mb: 2 }} />
                  <Typography variant="h6" sx={{ color: 'var(--text-secondary)', mb: 1 }}>
                    No products yet
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'var(--text-muted)', textAlign: 'center' }}>
                    Start by adding your first product to begin selling!
                  </Typography>
                </Box>
              ) : (
                <Box>
                  {recentProducts.map((product, index) => (
                    <Box key={product.id}>
                      <Box 
                        display="flex" 
                        alignItems="center" 
                        justifyContent="space-between" 
                        py={2}
                        sx={{
                          '&:hover': {
                            backgroundColor: 'var(--surface-color)',
                            borderRadius: 'var(--radius-sm)'
                          }
                        }}
                      >
                        <Box display="flex" alignItems="center" gap={2}>
                          <Avatar 
                            src={product.imageUrl || product.image || (product.images && product.images[0]) || undefined}
                            alt={product.name}
                            sx={{ 
                              width: 48, 
                              height: 48,
                              backgroundColor: 'var(--primary-color)',
                              fontSize: '1.2rem'
                            }}
                          >
                            {(!product.imageUrl && !product.image && !(product.images && product.images[0])) ? product.name.charAt(0).toUpperCase() : null}
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 'var(--font-weight-bold)', color: 'var(--text-primary)' }}>
                              {product.name}
                            </Typography>
                            <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                              ₹{product.price} • Stock: {product.quantity}
                            </Typography>
                          </Box>
                        </Box>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Chip 
                            label={product.isActive ? 'Active' : 'Inactive'} 
                            color={product.isActive ? 'success' : 'default'} 
                            size="small"
                            sx={{ fontWeight: 'var(--font-weight-medium)' }}
                          />
                        </Box>
                      </Box>
                      {index < recentProducts.length - 1 && <Divider />}
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
        
        {/* Quick Actions Section */}
        <Grid item xs={12} md={4}>
          <Card 
            sx={{ 
              height: '100%',
              background: 'var(--background-color)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              boxShadow: 'var(--shadow-sm)',
              transition: 'var(--transition-normal)',
              '&:hover': {
                boxShadow: 'var(--shadow-md)'
              }
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: 'var(--font-weight-bold)', color: 'var(--text-primary)', mb: 1 }}>
                Quick Actions
              </Typography>
              <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 3 }}>
                Manage your store efficiently
              </Typography>
              
              <Box display="flex" flexDirection="column" gap={2}>
                <Button 
                  variant="outlined" 
                  fullWidth 
                  startIcon={<InventoryIcon />}
                  href="/seller/inventory"
                  sx={{
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                    '&:hover': {
                      borderColor: 'var(--primary-color)',
                      backgroundColor: 'var(--surface-color)'
                    }
                  }}
                >
                  Manage Inventory
                </Button>
                <Button 
                  variant="outlined" 
                  fullWidth 
                  startIcon={<OrdersIcon />}
                  href="/seller/orders"
                  sx={{
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                    '&:hover': {
                      borderColor: 'var(--primary-color)',
                      backgroundColor: 'var(--surface-color)'
                    }
                  }}
                >
                  View Orders
                </Button>
                <Button 
                  variant="outlined" 
                  fullWidth 
                  startIcon={<ChatIcon />}
                  href="/seller/messages"
                  sx={{
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                    '&:hover': {
                      borderColor: 'var(--primary-color)',
                      backgroundColor: 'var(--surface-color)'
                    }
                  }}
                >
                  Messages
                </Button>
                <Button 
                  variant="outlined" 
                  fullWidth 
                  startIcon={<AnalyticsIcon />}
                  href="/seller/analytics"
                  sx={{
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-primary)',
                    '&:hover': {
                      borderColor: 'var(--primary-color)',
                      backgroundColor: 'var(--surface-color)'
                    }
                  }}
                >
                  View Analytics
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SellerDashboardPage;
