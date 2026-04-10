import React from 'react';
import { TextField as MuiTextField } from '@mui/material';
import { styled } from '@mui/material/styles';

const StyledTextField = styled(MuiTextField)(({ theme, variant, size }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 'var(--radius-sm)',
    backgroundColor: 'var(--background-color)',
    transition: 'var(--transition-normal)',
    
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--primary-color)',
      borderWidth: '2px',
    },
    
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--primary-color)',
      borderWidth: '2px',
    },
    
    '&.Mui-error .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--error-color)',
    },
  },
  
  '& .MuiInputLabel-root': {
    fontWeight: 'var(--font-weight-medium)',
    color: 'var(--text-secondary)',
    
    '&.Mui-focused': {
      color: 'var(--primary-color)',
    },
    
    '&.Mui-error': {
      color: 'var(--error-color)',
    },
  },
  
  '& .MuiInputBase-input': {
    padding: 'var(--space-sm) var(--space-md)',
    fontSize: '1rem',
    fontWeight: 'var(--font-weight-normal)',
    color: 'var(--text-primary)',
    
    '&::placeholder': {
      color: 'var(--text-muted)',
      opacity: 1,
    },
  },
  
  '& .MuiFormHelperText-root': {
    marginTop: 'var(--space-xs)',
    fontSize: '0.875rem',
    fontWeight: 'var(--font-weight-normal)',
    
    '&.Mui-error': {
      color: 'var(--error-color)',
    },
  },
  
  // Size variants
  ...(size === 'small' && {
    '& .MuiInputBase-input': {
      padding: 'var(--space-xs) var(--space-sm)',
      fontSize: '0.875rem',
    },
  }),
  
  ...(size === 'large' && {
    '& .MuiInputBase-input': {
      padding: 'var(--space-md) var(--space-lg)',
      fontSize: '1.125rem',
    },
  }),
  
  // Variants
  ...(variant === 'filled' && {
    '& .MuiFilledInput-root': {
      backgroundColor: 'var(--surface-color)',
      borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--border-color)',
      
      '&:hover': {
        backgroundColor: 'var(--surface-light)',
        borderColor: 'var(--primary-color)',
      },
      
      '&.Mui-focused': {
        backgroundColor: 'var(--background-color)',
        borderColor: 'var(--primary-color)',
      },
    },
  }),
}));

const TextField = ({ 
  variant = 'outlined', 
  size = 'medium',
  ...props 
}) => {
  return (
    <StyledTextField
      variant={variant}
      size={size}
      {...props}
    />
  );
};

export default TextField;
