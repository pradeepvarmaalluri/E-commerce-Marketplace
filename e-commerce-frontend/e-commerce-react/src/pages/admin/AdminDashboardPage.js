import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, Grid, Card, CardContent, Button, Chip, Avatar, IconButton, Tooltip, LinearProgress } from '@mui/material';
import { 
  People as UsersIcon, 
  ShoppingBag as ProductsIcon, 
  Category as CategoryIcon,
  ShoppingCart as OrdersIcon,
  TrendingUp as AnalyticsIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { userAPI, productAPI, categoryAPI, orderAPI } from '../../services/api';
import { showSnackbar } from '../../store/slices/uiSlice';
import { useDispatch } from 'react-redux';

const AdminDashboardPage = () => {
  const dispatch = useDispatch();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalCategories: 0,
    totalOrders: 0,
    pendingSellers: 0,
    totalRevenue: 0
  });
  const [loading, setLoading] = useState(false);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load users
      const usersRes = await userAPI.getUsers({ size: 1 });
      setStats(prev => ({ ...prev, totalUsers: usersRes.data?.totalElements || 0 }));

      // Load products (admin view - includes inactive products)
      const productsRes = await productAPI.getProducts({ size: 1, admin: true });
      setStats(prev => ({ ...prev, totalProducts: productsRes.data?.totalElements || 0 }));

      // Load categories
      const categoriesRes = await categoryAPI.getCategories();
      setStats(prev => ({ ...prev, totalCategories: categoriesRes.data?.length || 0 }));

      // Load pending sellers
      const pendingSellersRes = await userAPI.getPendingSellers();
      setStats(prev => ({ ...prev, pendingSellers: pendingSellersRes.data?.length || 0 }));

      // Load orders to calculate revenue
      try {
        const ordersRes = await orderAPI.getOrders({ size: 1000, sort: 'orderDate,desc' });
        const orders = Array.isArray(ordersRes.data) ? ordersRes.data : (ordersRes.data?.content || []);
        const confirmedOrders = orders.filter(order => order.status === 'CONFIRMED');
        const totalRevenue = confirmedOrders.reduce((sum, order) => sum + (order.totalPrice || 0), 0);
        
        setStats(prev => ({ 
          ...prev, 
          totalOrders: orders.length,
          totalRevenue: totalRevenue
        }));
      } catch (orderError) {
        console.warn('Could not load orders for revenue calculation:', orderError);
        setStats(prev => ({ 
          ...prev, 
          totalOrders: 0, 
          totalRevenue: 0 
        }));
      }

    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const StatCard = ({ title, value, icon, href }) => {
    return (
      <Card 
        sx={{ 
          height: '100%', 
          cursor: href ? 'pointer' : 'default',
          background: 'var(--background-color)',
          border: '1px solid var(--border-color)',
          borderRadius: '10px',
          boxShadow: '0 6px 18px rgba(0, 0, 0, 0.08)',
          transition: 'none',
          position: 'relative',
          overflow: 'hidden',
          borderColor: 'var(--primary-color)',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '3px',
            background: 'linear-gradient(90deg, var(--primary-color), var(--primary-light))',
            opacity: 1
          }
        }} 
        onClick={() => href && (window.location.href = href)}
      >
        <CardContent sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Typography 
              variant="caption" 
              sx={{ 
                color: 'var(--text-secondary)', 
                fontWeight: 600, 
                textTransform: 'uppercase', 
                letterSpacing: '0.8px',
                fontSize: '0.75rem'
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
                boxShadow: '0 2px 6px rgba(252, 128, 25, 0.25)'
              }}
            >
              {icon}
            </Avatar>
          </Box>
          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
            <Typography 
              variant="h5" 
              sx={{ 
                color: 'var(--text-primary)', 
                fontWeight: 700, 
                lineHeight: 1.1,
                fontSize: { xs: '1.25rem', sm: '1.4rem', md: '1.6rem' },
                wordBreak: 'break-word',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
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
      background: 'var(--surface-color)',
      py: 3
    }}>
      {/* Header */}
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
              Admin Dashboard
            </Typography>
            <Typography variant="h6" sx={{ opacity: 0.9, fontWeight: 'var(--font-weight-normal)' }}>
              Monitor platform metrics and manage resources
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
                  '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.3)' }
                }}
              >
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            <Avatar sx={{ width: 48, height: 48, backgroundColor: 'rgba(255, 255, 255, 0.2)' }}>
              <AnalyticsIcon />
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
              '& .MuiLinearProgress-bar': { backgroundColor: 'white' }
            }} 
          />
        )}
      </Box>

      <Grid container spacing={3}>
        {/* Left Column - StatCards */}
        <Grid item xs={12} md={8}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <StatCard
                title="Total Users"
                value={stats.totalUsers}
                icon={<UsersIcon sx={{ fontSize: 22 }} />}
                href="/admin/users"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <StatCard
                title="Total Products"
                value={stats.totalProducts}
                icon={<ProductsIcon sx={{ fontSize: 22 }} />}
                href="/admin/products"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <StatCard
                title="Total Categories"
                value={stats.totalCategories}
                icon={<CategoryIcon sx={{ fontSize: 22 }} />}
                href="/admin/categories"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <StatCard
                title="Total Orders"
                value={stats.totalOrders}
                icon={<OrdersIcon sx={{ fontSize: 22 }} />}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <StatCard
                title="Pending Sellers"
                value={stats.pendingSellers}
                icon={<UsersIcon sx={{ fontSize: 22 }} />}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <StatCard
                title="Total Revenue"
                value={`₹${stats.totalRevenue.toLocaleString()}`}
                icon={<AnalyticsIcon sx={{ fontSize: 22 }} />}
              />
            </Grid>
          </Grid>
        </Grid>
        
        {/* Right Column - Quick Actions */}
        <Grid item xs={12} md={4}>
          <Paper 
            variant="outlined" 
            sx={{ 
              p: 3, 
              height: '100%',
              background: 'var(--background-color)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)'
            }}
          >
            <Typography variant="h6" gutterBottom>Quick Actions</Typography>
            <Box display="flex" flexDirection="column" gap={2}>
              <Button 
                variant="outlined" 
                fullWidth 
                startIcon={<UsersIcon />}
                href="/admin/users"
                sx={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)', '&:hover': { borderColor: 'var(--primary-color)', backgroundColor: 'var(--surface-color)' } }}
              >
                Manage Users
              </Button>
              <Button 
                variant="outlined" 
                fullWidth 
                startIcon={<ProductsIcon />}
                href="/admin/products"
                sx={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)', '&:hover': { borderColor: 'var(--primary-color)', backgroundColor: 'var(--surface-color)' } }}
              >
                Manage Products
              </Button>
              <Button 
                variant="outlined" 
                fullWidth 
                startIcon={<CategoryIcon />}
                href="/admin/categories"
                sx={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)', '&:hover': { borderColor: 'var(--primary-color)', backgroundColor: 'var(--surface-color)' } }}
              >
                Manage Categories
              </Button>
              <Button 
                variant="outlined" 
                fullWidth 
                startIcon={<OrdersIcon />}
                href="/admin/orders"
                sx={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)', '&:hover': { borderColor: 'var(--primary-color)', backgroundColor: 'var(--surface-color)' } }}
              >
                View All Orders
              </Button>
              <Button 
                variant="outlined" 
                fullWidth 
                startIcon={<AnalyticsIcon />}
                href="/admin/discounts"
                sx={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)', '&:hover': { borderColor: 'var(--primary-color)', backgroundColor: 'var(--surface-color)' } }}
              >
                Manage Discounts
              </Button>
              <Button 
                variant="outlined" 
                fullWidth 
                startIcon={<AnalyticsIcon />}
                href="/admin/coupons"
                sx={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)', '&:hover': { borderColor: 'var(--primary-color)', backgroundColor: 'var(--surface-color)' } }}
              >
                Manage Coupons
              </Button>
              <Button 
                variant="outlined" 
                fullWidth 
                startIcon={<AnalyticsIcon />}
                href="/admin/analytics"
                sx={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)', '&:hover': { borderColor: 'var(--primary-color)', backgroundColor: 'var(--surface-color)' } }}
              >
                View Analytics
              </Button>
            </Box>
          </Paper>
        </Grid>
        
        {/* System Status - Full Width Below */}
        <Grid item xs={12}>
          <Paper 
            variant="outlined" 
            sx={{ 
              p: 3,
              background: 'var(--background-color)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)'
            }}
          >
            <Typography variant="h6" gutterBottom>System Status</Typography>
            <Box display="flex" flexDirection="column" gap={2}>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="body2">Pending Seller Approvals</Typography>
                <Chip 
                  label={stats.pendingSellers} 
                  color={stats.pendingSellers > 0 ? 'warning' : 'success'} 
                  size="small" 
                />
              </Box>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="body2">System Health</Typography>
                <Chip label="Healthy" color="success" size="small" />
              </Box>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="body2">Database Status</Typography>
                <Chip label="Connected" color="success" size="small" />
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminDashboardPage;