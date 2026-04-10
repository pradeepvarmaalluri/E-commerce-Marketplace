import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Box,
  useMediaQuery,
} from '@mui/material';
import {
  Home as HomeIcon,
  ShoppingBag as ProductsIcon,
  ShoppingCart as CartIcon,
  Receipt as OrdersIcon,
  Person as ProfileIcon,
  Store as StoreIcon,
  AdminPanelSettings as AdminIcon,
  Analytics as AnalyticsIcon,
  Inventory as InventoryIcon,
  People as UsersIcon,
  Category as CategoryIcon,
  LocalOffer as DiscountIcon,  
  AssignmentReturn as ReturnsIcon,
  Chat as ChatIcon,
  PersonAdd as PendingSellersIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import { logoutUser } from '../../store/slices/authSlice';

export const drawerWidth = 240;

const Sidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, role } = useSelector((state) => state.auth || {});
  const { sidebarOpen } = useSelector((state) => state.ui || { sidebarOpen: false });
  const isDesktop = useMediaQuery('(min-width:900px)');

  const getMenuItems = () => {
    const commonItems = [
      { text: 'Home', icon: <HomeIcon />, path: '/' },
      { text: 'Products', icon: <ProductsIcon />, path: '/products' },
    ];

    if (!isAuthenticated) return commonItems;

    const buyerItems = [
      { text: 'Cart', icon: <CartIcon />, path: '/cart' },
      { text: 'Orders', icon: <OrdersIcon />, path: '/orders' },
      { text: 'Messages', icon: <ChatIcon />, path: '/messages' },
      { text: 'Profile', icon: <ProfileIcon />, path: '/profile' },
    ];

    const sellerItems = [
      { text: 'Dashboard', icon: <StoreIcon />, path: '/seller/dashboard' },
      { text: 'Inventory', icon: <InventoryIcon />, path: '/seller/inventory' },
      { text: 'Orders', icon: <OrdersIcon />, path: '/seller/orders' },
      { text: 'Returns', icon: <ReturnsIcon />, path: '/seller/returns' },
      { text: 'Messages', icon: <ChatIcon />, path: '/seller/messages' },
      { text: 'Analytics', icon: <AnalyticsIcon />, path: '/seller/analytics' },
    ];

    const adminItems = [
      { text: 'Dashboard', icon: <AdminIcon />, path: '/admin/dashboard' },
      { text: 'Users', icon: <UsersIcon />, path: '/admin/users' },
      { text: 'Pending Sellers', icon: <PendingSellersIcon />, path: '/admin/pending-sellers' },
      { text: 'Products', icon: <ProductsIcon />, path: '/admin/products' },
      { text: 'Categories', icon: <CategoryIcon />, path: '/admin/categories' },
      { text: 'Orders', icon: <OrdersIcon />, path: '/admin/orders' },
      { text: 'Discounts', icon: <DiscountIcon />, path: '/admin/discounts' },
      { text: 'Coupons', icon: <DiscountIcon />, path: '/admin/coupons' },
      { text: 'Analytics', icon: <AnalyticsIcon />, path: '/admin/analytics' },
    ];

    switch (role) {
      case 'ADMIN':
        return adminItems;
      case 'SELLER':
        return sellerItems;
      default:
        return [...commonItems, ...buyerItems];
    }
  };

  const menuItems = getMenuItems();
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/');
  };

  return (
    <Drawer
      variant={isDesktop ? 'persistent' : 'temporary'}
      anchor="left"
      open={sidebarOpen}
      ModalProps={{ keepMounted: true }}
      sx={{
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          top: 0,
          height: '100vh',
          borderRight: '1px solid #e5e7eb',
          backgroundColor: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      {/* Zylo Title Fixed at Top */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          textAlign: 'center',
          py: 1.5,
          backgroundColor: '#ffffff',
          zIndex: 1,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'baseline',
        }}
      >
        <Typography
          variant="h3"
          sx={{
            fontWeight: 700,
            fontSize: '2.5rem',
            color: '#ff9800',
            lineHeight: 1,
          }}
        >
          Z
        </Typography>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            fontSize: '1.6rem',
            color: '#000000',
            lineHeight: 1,
            ml: 0.2,
          }}
        >
          ylo
        </Typography>
      </Box>

      {/* Menu Items */}
      <List sx={{ 
        flexGrow: 1,
        pt: 0,
      }}>
        {menuItems.map((item, index) => (
          <ListItem key={index} disablePadding>
            <ListItemButton
              component="a"
              href={item.path}
              sx={{
                '&:hover': {
                  backgroundColor: '#fff3e0',
                },
                '&.Mui-selected': {
                  backgroundColor: '#ff9800',
                  borderLeft: '3px solid var(--primary-color)',
                  paddingLeft: 1.5,
                },
              }}
              selected={currentPath === item.path}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      {/* Logout */}
      {isAuthenticated && (
        <List>
          <ListItem disablePadding>
            <ListItemButton
              onClick={handleLogout}
              sx={{
                '&:hover': {
                  backgroundColor: '#fff3e0',
                },
                '&.Mui-selected': {
                  backgroundColor: '#ff9800',
                  borderLeft: '3px solid var(--primary-color)',
                  paddingLeft: 1.5,
                },
              }}
            >
              <ListItemIcon><LogoutIcon /></ListItemIcon>
              <ListItemText primary="Logout" />
            </ListItemButton>
          </ListItem>
        </List>
      )}
    </Drawer>
  );
};

export default Sidebar;