import React from 'react';
import { Button as MuiButton } from '@mui/material';
import { styled } from '@mui/material/styles';

const StyledButton = styled(MuiButton)(({ theme, variant, size, color }) => ({
  borderRadius: 'var(--radius-sm)',
  textTransform: 'none',
  fontWeight: 'var(--font-weight-medium)',
  transition: 'var(--transition-normal)',
  minHeight: 40,
  border: 'none',
  cursor: 'pointer',
  position: 'relative',
  overflow: 'hidden',
  
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: 'var(--shadow-lg)',
  },
  
  '&:active': {
    transform: 'translateY(0)',
    boxShadow: 'var(--shadow-md)',
  },
  
  '&:disabled': {
    opacity: 0.6,
    cursor: 'not-allowed',
    transform: 'none',
    boxShadow: 'none',
  },
  
  // Contained variant with solid colors
  ...(variant === 'contained' && {
    background: 'var(--primary-color)',
    color: 'white',
    boxShadow: 'var(--shadow-md)',
    
    '&:hover': {
      background: 'var(--primary-dark)',
      transform: 'translateY(-2px)',
      boxShadow: 'var(--shadow-lg)',
    },
    
    // Color variants
    ...(color === 'success' && {
      background: theme.palette.success.main,
      '&:hover': {
        background: theme.palette.success.dark,
      },
    }),
    ...(color === 'warning' && {
      background: theme.palette.warning.main,
      '&:hover': {
        background: theme.palette.warning.dark,
      },
    }),
    ...(color === 'error' && {
      background: theme.palette.error.main,
      '&:hover': {
        background: theme.palette.error.dark,
      },
    }),
  }),
  
  // Outlined variant
  ...(variant === 'outlined' && {
    border: '2px solid var(--primary-color)',
    color: 'var(--primary-color)',
    backgroundColor: 'transparent',
    
    '&:hover': {
      backgroundColor: 'var(--primary-color)',
      color: 'white',
      borderColor: 'var(--primary-color)',
      transform: 'translateY(-2px)',
      boxShadow: 'var(--shadow-lg)',
    },
    
    // Color variants for outlined
    ...(color === 'success' && {
      borderColor: theme.palette.success.main,
      color: theme.palette.success.main,
      '&:hover': {
        backgroundColor: theme.palette.success.main,
        color: 'white',
      },
    }),
    ...(color === 'warning' && {
      borderColor: theme.palette.warning.main,
      color: theme.palette.warning.main,
      '&:hover': {
        backgroundColor: theme.palette.warning.main,
        color: 'white',
      },
    }),
    ...(color === 'error' && {
      borderColor: theme.palette.error.main,
      color: theme.palette.error.main,
      '&:hover': {
        backgroundColor: theme.palette.error.main,
        color: 'white',
      },
    }),
  }),
  
  // Text variant
  ...(variant === 'text' && {
    color: 'var(--primary-color)',
    backgroundColor: 'transparent',
    padding: '8px 16px',
    
    '&:hover': {
      backgroundColor: 'rgba(252, 128, 25, 0.1)',
      transform: 'translateY(-1px)',
    },
  }),
  
  // Size variants
  ...(size === 'small' && {
    padding: '6px 16px',
    fontSize: '0.875rem',
    minHeight: 32,
  }),
  ...(size === 'medium' && {
    padding: '10px 24px',
    fontSize: '1rem',
    minHeight: 40,
  }),
  ...(size === 'large' && {
    padding: '14px 32px',
    fontSize: '1.125rem',
    minHeight: 48,
  }),
}));

const Button = ({ 
  children, 
  variant = 'contained', 
  size = 'medium', 
  color = 'primary',
  loading = false,
  ...props 
}) => {
  return (
    <StyledButton
      variant={variant}
      size={size}
      color={color}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <div className="ds-spinner" style={{ marginRight: '8px' }} />
      ) : null}
      {children}
    </StyledButton>
  );
};

export default Button;
