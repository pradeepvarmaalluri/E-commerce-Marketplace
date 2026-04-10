import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Box, Container, Typography, Grid, CircularProgress, Button } from '@mui/material';
import ProductCard from '../../components/ui/ProductCard';
import { productAPI } from '../../services/api';
import { showSnackbar } from '../../store/slices/uiSlice';

const WishlistPage = () => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((s) => s.auth || {});
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadWishlist = async () => {
    try {
      setLoading(true);
      const res = await productAPI.getWishlist();
      const list = Array.isArray(res?.data) ? res.data : [];
      const mapped = list.map((w) => ({
        id: w.productId,
        name: w.productName,
        price: w.productPrice,
        imageUrls: w.productImage ? [w.productImage] : [],
      }));
      setItems(mapped);
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromWishlist = (productId) => {
    // Remove the item from the local state
    setItems(prevItems => prevItems.filter(item => item.id !== productId));
    
    // Show a notification that the item was removed from wishlist
    dispatch(showSnackbar({ 
      message: 'Item removed from wishlist and added to cart', 
      severity: 'success' 
    }));
  };

  useEffect(() => {
    if (isAuthenticated) loadWishlist();
  }, [isAuthenticated]);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 700, color: '#333', mb: 1 }}>My Wishlist</Typography>
      <Typography variant="body2" sx={{ color: '#666', mb: 3 }}>
        Items you saved for later. Clicking "Add to Cart" will remove the item from your wishlist.
      </Typography>
      {loading ? (
        <Box display="flex" justifyContent="center" py={6}><CircularProgress /></Box>
      ) : items.length ? (
        <Grid container spacing={2}>
          {items.map((p) => (
            <Grid key={p.id} item xs={12} sm={6} md={3}>
              <ProductCard 
                product={p} 
                isInWishlist={true}
                onWishlistRemove={handleRemoveFromWishlist}
              />
            </Grid>
          ))}
        </Grid>
      ) : (
        <Box sx={{ p: 4, textAlign: 'center', bgcolor: 'var(--surface-color)', borderRadius: 'var(--radius-sm)' }}>
          <Typography variant="body2" color="text.secondary">No items in wishlist.</Typography>
          <Button size="small" sx={{ mt: 1 }} href="/products">Browse Products</Button>
        </Box>
      )}
    </Container>
  );
};

export default WishlistPage;