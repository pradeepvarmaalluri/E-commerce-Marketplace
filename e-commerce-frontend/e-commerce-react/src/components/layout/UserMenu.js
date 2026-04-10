import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { IconButton, Menu, MenuItem, Avatar, Button, Typography, Box } from '@mui/material';
import { Person as PersonIcon } from '@mui/icons-material';
import { logoutUser } from '../../store/slices/authSlice';

const UserMenu = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated, role } = useSelector((s) => s.auth || {});
  // Removed cart icon and badge from navbar per request

  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/');
    setAnchorEl(null);
  };

  if (!isAuthenticated) {
    return (
      <>
        <Button 
          component={RouterLink} 
          to="/login" 
          sx={{ 
            mr: 1,
            color: 'var(--text-secondary)',
            fontWeight: 'var(--font-weight-medium)',
            textTransform: 'none',
            fontSize: '0.95rem',
            '&:hover': {
              backgroundColor: 'var(--surface-color)',
              color: 'var(--primary-color)'
            }
          }}
        >
          Login
        </Button>
        <Button 
          component={RouterLink} 
          to="/register/seller" 
          sx={{ 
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
      </>
    );
  }

  return (
    <>
      <Box 
        onClick={(e) => setAnchorEl(e.currentTarget)} 
        sx={{ 
          display: 'flex',
          alignItems: 'center',
          cursor: 'pointer',
          '&:hover': {
            color: 'var(--primary-color)'
          }
        }}
      >
        <IconButton 
          sx={{ 
            color: 'inherit',
            p: 0,
            mr: 1
          }}
        >
          <PersonIcon />
        </IconButton>
        <Typography 
          variant="body1" 
          sx={{ 
            fontWeight: 'var(--font-weight-medium)',
            color: 'inherit'
          }}
        >
          {user?.name || 'User'}
        </Typography>
      </Box>
      <Menu 
        anchorEl={anchorEl} 
        open={open} 
        onClose={() => setAnchorEl(null)}
        PaperProps={{
          sx: {
            mt: 1,
            minWidth: 160,
            boxShadow: 'var(--shadow-lg)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)'
          }
        }}
      >
        {/* Show Profile only for non-admin users */}
        {role !== 'ADMIN' && (
          <MenuItem 
            onClick={() => { navigate('/profile'); setAnchorEl(null); }}
            sx={{
              fontSize: '0.9rem',
              fontWeight: 'var(--font-weight-medium)',
              '&:hover': {
                backgroundColor: 'var(--surface-color)'
              }
            }}
          >
            Profile
          </MenuItem>
        )}
        
        {/* Show Orders only for buyers (not admin or seller) */}
        {role !== 'ADMIN' && role !== 'SELLER' && (
          <MenuItem 
            onClick={() => { navigate('/orders'); setAnchorEl(null); }}
            sx={{
              fontSize: '0.9rem',
              fontWeight: 'var(--font-weight-medium)',
              '&:hover': {
                backgroundColor: 'var(--surface-color)'
              }
            }}
          >
            Orders
          </MenuItem>
        )}
        
        <MenuItem 
          onClick={handleLogout}
          sx={{
            fontSize: '0.9rem',
            fontWeight: 'var(--font-weight-medium)',
            color: 'var(--error-color)',
            '&:hover': {
              backgroundColor: 'var(--surface-color)'
            }
          }}
        >
          Logout
        </MenuItem>
      </Menu>
    </>
  );
};

export default UserMenu;