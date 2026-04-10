import React from 'react';
import { Card as MuiCard, CardContent, CardMedia, CardActions } from '@mui/material';
import { styled } from '@mui/material/styles';

const StyledCard = styled(MuiCard)(({ theme, variant, elevation }) => ({
  borderRadius: 'var(--radius-sm)',
  overflow: 'hidden',
  backgroundColor: 'var(--background-color)',
  border: '1px solid var(--border-color)',
  boxShadow: 'var(--shadow-md)',
  transition: 'var(--transition-normal)',
  position: 'relative',
  
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: 'var(--shadow-lg)',
  },
  
  // Variants
  ...(variant === 'elevated' && {
    boxShadow: 'var(--shadow-lg)',
    '&:hover': {
      transform: 'translateY(-4px)',
      boxShadow: 'var(--shadow-xl)',
    },
  }),
  
  ...(variant === 'outlined' && {
    boxShadow: 'none',
    border: '2px solid var(--border-color)',
    '&:hover': {
      borderColor: 'var(--primary-color)',
      transform: 'translateY(-2px)',
      boxShadow: 'var(--shadow-md)',
    },
  }),
  
  ...(variant === 'filled' && {
    backgroundColor: 'var(--surface-color)',
    border: 'none',
    '&:hover': {
      backgroundColor: 'var(--surface-light)',
    },
  }),
}));

const Card = ({ children, variant = 'default', elevation = 'medium', ...props }) => {
  return <StyledCard variant={variant} elevation={elevation} {...props}>{children}</StyledCard>;
};

const CardHeader = ({ children, ...props }) => {
  return (
    <CardContent 
      sx={{ 
        pb: 0,
        padding: 'var(--space-md)',
        borderBottom: '1px solid var(--border-light)',
        backgroundColor: 'var(--surface-color)',
      }} 
      {...props}
    >
      {children}
    </CardContent>
  );
};

const CardBody = ({ children, ...props }) => {
  return (
    <CardContent 
      sx={{ 
        padding: 'var(--space-md)',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
      }} 
      {...props}
    >
      {children}
    </CardContent>
  );
};

const CardImage = ({ src, alt, height = 160, ...props }) => {
  return (
    <CardMedia
      component="img"
      height={height}
      image={src}
      alt={alt}
      sx={{ 
        objectFit: 'cover',
        backgroundColor: 'var(--surface-color)',
        transition: 'var(--transition-normal)',
      }}
      {...props}
    />
  );
};

const CardFooter = ({ children, ...props }) => {
  return (
    <CardActions 
      sx={{ 
        padding: 'var(--space-md)',
        borderTop: '1px solid var(--border-light)',
        backgroundColor: 'var(--surface-color)',
        justifyContent: 'space-between',
      }} 
      {...props}
    >
      {children}
    </CardActions>
  );
};

// Product Card specific component
const ProductCard = ({ children, ...props }) => {
  return (
    <Card 
      variant="elevated"
      sx={{
        height: 380,
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
      }}
      {...props}
    >
      {children}
    </Card>
  );
};

export { Card, CardHeader, CardBody, CardImage, CardFooter, ProductCard };
export default Card;
