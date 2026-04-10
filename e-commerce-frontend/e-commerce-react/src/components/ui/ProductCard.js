import React, { useMemo, useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, IconButton, Chip, Rating, Tooltip } from '@mui/material';
import { FavoriteBorder as WishIcon, Favorite as WishFilled, AddShoppingCart as CartIcon } from '@mui/icons-material';
import { ProductCard as Card, CardBody } from './Card';
import Button from './Button';
import { addToCart } from '../../store/slices/cartSlice';
import { addToWishlist, removeFromWishlist } from '../../store/slices/productSlice';
import { reviewAPI } from '../../services/api';

const ProductCard = ({ product, noCard = false, isInWishlist: initialIsInWishlist = false, onWishlistRemove }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((s) => s.auth || {});
  const [isWished, setIsWished] = useState(initialIsInWishlist);
  const [rating, setRating] = useState({ averageRating: 0, totalReviews: 0 });
  const [ratingLoading, setRatingLoading] = useState(true);
  const [isUpdatingWishlist, setIsUpdatingWishlist] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const imageUrl = useMemo(() => product?.imageUrls?.[0] || '/api/placeholder/300/200', [product]);

  // Update isWished when initialIsInWishlist prop changes
  useEffect(() => {
    setIsWished(initialIsInWishlist);
  }, [initialIsInWishlist]);

  // Fetch product rating
  useEffect(() => {
    const fetchRating = async () => {
      if (!product?.id) return;
      try {
        setRatingLoading(true);
        const response = await reviewAPI.getProductRating(product.id);
        if (response?.data) {
          setRating({
            averageRating: response.data.averageRating || 0,
            totalReviews: response.data.totalReviews || 0
          });
        }
      } catch (error) {
        console.warn('Failed to fetch product rating:', error);
        setRating({ averageRating: 0, totalReviews: 0 });
      } finally {
        setRatingLoading(false);
      }
    };

    fetchRating();
  }, [product?.id]);

  const handleNavigate = () => {
    if (!product?.id) return;
    navigate(`/products/${product.id}`);
  };

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    if (!product?.id || !isAuthenticated || isAddingToCart) return;
    
    setIsAddingToCart(true);
    try {
      // Add to cart
      await dispatch(addToCart({ productId: product.id, quantity: 1 }));
      
      // If product is in wishlist, remove it
      if (isWished) {
        await dispatch(removeFromWishlist(product.id));
        setIsWished(false);
        
        // Notify parent component to update its state
        if (onWishlistRemove) {
          onWishlistRemove(product.id);
        }
      }
    } catch (error) {
      console.error('Failed to add to cart or update wishlist:', error);
    } finally {
      setIsAddingToCart(false);
    }
  };

  const toggleWishlist = async (e) => {
    e.stopPropagation();
    if (!product?.id || !isAuthenticated || isUpdatingWishlist) return;
    
    setIsUpdatingWishlist(true);
    try {
      if (isWished) {
        await dispatch(removeFromWishlist(product.id));
        setIsWished(false);
        
        // Notify parent component to update its state
        if (onWishlistRemove) {
          onWishlistRemove(product.id);
        }
      } else {
        await dispatch(addToWishlist(product.id));
        setIsWished(true);
      }
    } catch (error) {
      console.error('Failed to update wishlist:', error);
      // Revert the state if the operation failed
      setIsWished(isWished);
    } finally {
      setIsUpdatingWishlist(false);
    }
  };

  if (noCard) {
    return (
      <Box
        className="ds-hover-lift-lg"
        onClick={handleNavigate}
        sx={{
          cursor: 'pointer',
          width: '100%',
          height: 320,
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 'var(--radius-sm)',
          backgroundColor: 'var(--background-color)',
          boxShadow: 'var(--shadow-sm)',
          overflow: 'hidden',
          '&:hover .add-to-cart-overlay': {
            opacity: 1
          }
        }}
      >
        <Box sx={{ 
          position: 'relative', 
          width: '100%', 
          height: 240, 
          overflow: 'hidden', 
          backgroundColor: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 1
        }}>
          <img
            src={imageUrl}
            alt={product?.name}
            style={{ 
              maxWidth: '100%',
              maxHeight: '100%',
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              objectPosition: 'center',
              transition: 'transform 200ms ease-in-out',
            }}
          />
          {/* Wishlist Icon */}
          <Box sx={{ 
            position: 'absolute', 
            top: 'var(--space-sm)', 
            right: 'var(--space-sm)'
          }}>
            <Tooltip title={isWished ? 'Remove from wishlist' : 'Add to wishlist'}>
              <IconButton 
                onClick={toggleWishlist} 
                size="small" 
                disabled={isUpdatingWishlist}
                sx={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  color: isWished ? 'var(--error-color)' : 'var(--text-secondary)',
                  boxShadow: 'var(--shadow-sm)',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 1)',
                    transform: 'scale(1.08)'
                  },
                  '&.Mui-disabled': {
                    backgroundColor: 'rgba(255, 255, 255, 0.7)',
                    color: isWished ? 'var(--error-color)' : 'var(--text-secondary)',
                  }
                }}
              >
                {isWished ? <WishFilled fontSize="small" /> : <WishIcon fontSize="small" />}
              </IconButton>
            </Tooltip>
          </Box>
          
          {/* Add to Cart Icon Overlay */}
          <Box className="add-to-cart-overlay" sx={{ 
            position: 'absolute', 
            bottom: 'var(--space-sm)', 
            right: 'var(--space-sm)',
            opacity: 0,
            transition: 'opacity 200ms ease-in-out'
          }}>
            <Tooltip title="Add to Cart">
              <IconButton 
                onClick={handleAddToCart} 
                size="medium" 
                disabled={isAddingToCart}
                sx={{ 
                  backgroundColor: 'var(--primary-color)',
                  color: 'white',
                  boxShadow: 'var(--shadow-md)',
                  '&:hover': {
                    backgroundColor: 'var(--primary-dark)',
                    transform: 'scale(1.1)'
                  },
                  '&.Mui-disabled': {
                    backgroundColor: 'var(--primary-color)',
                    opacity: 0.7
                  }
                }}
              >
                <CartIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
        
        <Box sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: 'var(--space-xs)', 
          flex: 1,
          padding: 'var(--space-sm)',
          '& .price-row': { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }
        }}>
          <Typography 
            variant="h6" 
            component="h3" 
            sx={{ 
              fontWeight: 'var(--font-weight-bold)',
              color: 'var(--text-primary)',
              fontSize: '0.9rem',
              lineHeight: 1.2,
              mb: 'var(--space-xs)'
            }}
            noWrap
          >
            {product?.name}
          </Typography>
          
          <Box className="price-row">
            <Typography 
              variant="h6" 
              sx={{ 
                color: 'var(--primary-color)',
                fontWeight: 'var(--font-weight-bold)',
                fontSize: '1rem',
              }}
            >
              ₹{product?.price}
            </Typography>
            {product?.mrp && product?.mrp > product?.price && (
              <Typography variant="caption" sx={{ color: 'var(--text-secondary)', textDecoration: 'line-through' }}>
                ₹{product?.mrp}
              </Typography>
            )}
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Card
      className="ds-hover-lift-lg"
      onClick={handleNavigate}
      sx={{
        cursor: 'pointer',
        width: '100%',
        height: 420,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 'var(--radius-sm)',
        '&:hover .add-to-cart-overlay': {
          opacity: 1
        }
      }}
    >
      <Box sx={{ 
        position: 'relative', 
        width: '100%', 
        height: 320, 
        overflow: 'hidden', 
        backgroundColor: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 1
      }}>
        <img
          src={imageUrl}
          alt={product?.name}
          style={{ 
            maxWidth: '100%',
            maxHeight: '100%',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            objectPosition: 'center',
            transition: 'transform 200ms ease-in-out',
          }}
        />
        {/* Wishlist Icon */}
        <Box sx={{ 
          position: 'absolute', 
          top: 'var(--space-sm)', 
          right: 'var(--space-sm)'
        }}>
          <Tooltip title={isWished ? 'Remove from wishlist' : 'Add to wishlist'}>
            <IconButton 
              onClick={toggleWishlist} 
              size="small" 
              disabled={isUpdatingWishlist}
              sx={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                color: isWished ? 'var(--error-color)' : 'var(--text-secondary)',
                boxShadow: 'var(--shadow-sm)',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 1)',
                  transform: 'scale(1.08)'
                },
                '&.Mui-disabled': {
                  backgroundColor: 'rgba(255, 255, 255, 0.7)',
                  color: isWished ? 'var(--error-color)' : 'var(--text-secondary)',
                }
              }}
            >
              {isWished ? <WishFilled fontSize="small" /> : <WishIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
        </Box>
        
        {/* Add to Cart Icon Overlay */}
        <Box className="add-to-cart-overlay" sx={{ 
          position: 'absolute', 
          bottom: 'var(--space-sm)', 
          right: 'var(--space-sm)',
          opacity: 0,
          transition: 'opacity 200ms ease-in-out'
        }}>
          <Tooltip title="Add to Cart">
            <IconButton 
              onClick={handleAddToCart} 
              size="medium" 
              disabled={isAddingToCart}
              sx={{ 
                backgroundColor: 'var(--primary-color)',
                color: 'white',
                boxShadow: 'var(--shadow-md)',
                '&:hover': {
                  backgroundColor: 'var(--primary-dark)',
                  transform: 'scale(1.1)'
                },
                '&.Mui-disabled': {
                  backgroundColor: 'var(--primary-color)',
                  opacity: 0.7
                }
              }}
            >
              <CartIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
      
      <CardBody sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        gap: 'var(--space-xs)', 
        flex: 1,
        padding: 'var(--space-sm)',
        '& .price-row': { display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }
      }}>
        <Typography 
          variant="h6" 
          component="h3" 
          sx={{ 
            fontWeight: 'var(--font-weight-bold)',
            color: 'var(--text-primary)',
            fontSize: '0.95rem',
            lineHeight: 1.2,
            mb: 'var(--space-xs)'
          }}
          noWrap
        >
          {product?.name}
        </Typography>
        
        <Box className="price-row">
          <Typography 
            variant="h6" 
            sx={{ 
              color: 'var(--primary-color)',
              fontWeight: 'var(--font-weight-bold)',
              fontSize: '1.1rem',
            }}
          >
            ₹{product?.price}
          </Typography>
          {product?.mrp && product?.mrp > product?.price && (
            <Typography variant="caption" sx={{ color: 'var(--text-secondary)', textDecoration: 'line-through' }}>
              ₹{product?.mrp}
            </Typography>
          )}
        </Box>
        
        <Box display="flex" alignItems="center" gap="var(--space-xs)">
          <Rating 
            value={ratingLoading ? 0 : Number(rating.averageRating)} 
            precision={0.1} 
            size="small" 
            readOnly 
            sx={{ 
              '& .MuiRating-iconFilled': {
                color: 'var(--warning-color)',
              }
            }}
          />
          <Typography 
            variant="caption" 
            sx={{ 
              color: 'var(--text-secondary)',
              fontWeight: 'var(--font-weight-medium)',
            }}
          >
            {ratingLoading ? '...' : `${Number(rating.averageRating).toFixed(1)} (${rating.totalReviews})`}
          </Typography>
        </Box>
        
        {product?.category?.name && (
          <Chip 
            label={product.category.name} 
            size="small" 
            variant="outlined" 
            sx={{ 
              mt: 'var(--space-xs)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-secondary)',
              fontSize: '0.7rem',
              height: 20,
            }} 
          />
        )}
      </CardBody>
    </Card>
  );
};

export default ProductCard;