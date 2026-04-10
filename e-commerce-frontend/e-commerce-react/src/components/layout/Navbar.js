import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Badge,
  Menu,
  MenuItem,
  Avatar,
  Box,
  InputBase,
  alpha,
} from '@mui/material';
import {
  Search as SearchIcon,
  ShoppingCart as CartIcon,
  Person as PersonIcon,
  Menu as MenuIcon,
  Store as StoreIcon,
  AdminPanelSettings as AdminIcon,
  FavoriteBorder as WishIcon,
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import NavbarSearch from './NavbarSearch';
import UserMenu from './UserMenu';
import { logoutUser } from '../../store/slices/authSlice';
import { toggleSidebar } from '../../store/slices/uiSlice';
import { Link as RouterLink } from 'react-router-dom';

const Search = styled('div')(({ theme }) => ({
  position: 'relative',
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.common.white, 0.15),
  '&:hover': {
    backgroundColor: alpha(theme.palette.common.white, 0.25),
  },
  marginRight: theme.spacing(2),
  marginLeft: 0,
  width: '100%',
  [theme.breakpoints.up('sm')]: {
    marginLeft: theme.spacing(3),
    width: 'auto',
  },
}));

const SearchIconWrapper = styled('div')(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: '100%',
  position: 'absolute',
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: 'inherit',
  '& .MuiInputBase-input': {
    padding: theme.spacing(1, 1, 1, 0),
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    transition: theme.transitions.create('width'),
    width: '100%',
    [theme.breakpoints.up('md')]: {
      width: '20ch',
    },
  },
}));

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated, role } = useSelector((state) => state.auth || {});
  const totalItems = useSelector((state) => (state.cart && typeof state.cart.totalItems === 'number') ? state.cart.totalItems : 0);
  
  const [anchorEl, setAnchorEl] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/');
    handleMenuClose();
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const getDashboardLink = () => {
    switch (role) {
      case 'ADMIN':
        return '/admin/dashboard';
      case 'SELLER':
        return '/seller/dashboard';
      default:
        return '/profile';
    }
  };

  const getDashboardIcon = () => {
    switch (role) {
      case 'ADMIN':
        return <AdminIcon />;
      case 'SELLER':
        return <StoreIcon />;
      default:
        return <PersonIcon />;
    }
  };

  return (
    <AppBar 
      position="sticky" 
      elevation={0}
      sx={{ 
        zIndex: 1300,
        backgroundColor: 'var(--background-color)',
        color: 'var(--text-primary)',
        border: 'none',
        boxShadow: 'none',
        marginBottom: 0,
      }}
    >
      <Toolbar sx={{ 
        gap: 2, 
        minHeight: '64px',
        px: { xs: 2, sm: 3 },
        paddingBottom: 0,
      }}>
        <IconButton
          edge="start"
          color="inherit"
          aria-label="menu"
          sx={{ 
            mr: 1,
            color: 'var(--text-secondary)',
            '&:hover': {
              backgroundColor: 'var(--surface-color)',
              color: 'var(--primary-color)'
            }
          }}
          onClick={() => dispatch(toggleSidebar())}
        >
          <MenuIcon />
        </IconButton>
        
        <Typography
  variant="h5"
  component={Link}
  to="/"
  sx={{
    flexGrow: 0,
    textDecoration: 'none',
    color: 'var(--text-primary)',
    fontWeight: 'var(--font-weight-bold)',
    fontSize: { xs: '1.25rem', sm: '1.5rem' },
    '&:hover': {
      color: 'var(--primary-color)',
    },
    display: 'inline-block'
  }}
>
  <Box
    component="span"
    sx={{
      color: 'orange', // your orange color here
      fontSize: { xs: '1.5rem', sm: '1.8rem' }, // slightly larger Z
      fontWeight: 'var(--font-weight-bold)',
    }}
  >
    Z
  </Box>
  ylo
</Typography>


        <Box sx={{ flex: 1, maxWidth: 720 }}>
          <NavbarSearch />
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        {/* Show cart, wishlist, and products only for buyers (not admin/seller) */}
        {isAuthenticated && role !== 'ADMIN' && role !== 'SELLER' && (
          <>
            <IconButton
              component={RouterLink}
              to="/wishlist"
              sx={{ 
                mr: 1,
                color: 'var(--text-secondary)',
                '&:hover': {
                  backgroundColor: 'var(--surface-color)',
                  color: 'var(--primary-color)'
                }
              }}
              aria-label="Wishlist"
            >
              <WishIcon />
            </IconButton>

            <IconButton
              component={RouterLink}
              to="/cart"
              sx={{ 
                mr: 1,
                color: 'var(--text-secondary)',
                '&:hover': {
                  backgroundColor: 'var(--surface-color)',
                  color: 'var(--primary-color)'
                }
              }}
              aria-label="Cart"
            >
              <Badge badgeContent={totalItems} color="error" overlap="circular">
                <CartIcon />
              </Badge>
            </IconButton>
          </>
        )}

        {/* Become Seller Button only for buyers (not admin/seller) */}
        {isAuthenticated && role !== 'ADMIN' && role !== 'SELLER' && (
          <Button 
            component={Link} 
            to="/register/seller" 
            sx={{ 
              mr: 1,
              color: 'var(--text-secondary)',
              fontWeight: 'var(--font-weight-bold)',
              textTransform: 'none',
              fontSize: '0.95rem',
              '&:hover': {
                color: 'var(--primary-color)'
              }
            }}
          >
            Become Seller
          </Button>
        )}

        {isAuthenticated ? (
          <>
            {/* Only show dashboard icon for admin and seller, not for buyers */}
            {(role === 'ADMIN' || role === 'SELLER') && (
              <IconButton
                component={Link}
                to={getDashboardLink()}
                sx={{ 
                  mr: 1,
                  color: 'var(--text-secondary)',
                  '&:hover': {
                    backgroundColor: 'var(--surface-color)',
                    color: 'var(--primary-color)'
                  }
                }}
              >
                {getDashboardIcon()}
              </IconButton>
            )}

            <UserMenu />
          </>
        ) : (
          <UserMenu />
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;