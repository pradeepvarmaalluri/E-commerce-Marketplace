import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  Button,
  Chip,
  Rating,
  Divider,
  TextField,
  Avatar,
  IconButton,
  CircularProgress,
  Stack,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import { Edit as EditIcon, Close as CloseIcon, Save as SaveIcon, ExpandMore as ExpandMoreIcon } from '@mui/icons-material';
import { AddShoppingCart as CartIcon, FavoriteBorder as WishIcon, Favorite as WishFilled } from '@mui/icons-material';
import { fetchProductById, fetchRecommendations, addToWishlist, removeFromWishlist } from '../../store/slices/productSlice';
import { addToCart } from '../../store/slices/cartSlice';
import { reviewAPI, productAPI, userAPI } from '../../services/api';
import ProductCard from '../../components/ui/ProductCard';
import { showSnackbar } from '../../store/slices/uiSlice';
import { useNavigate } from 'react-router-dom';

const ProductDetailPage = () => {
  const { id } = useParams();
  const productId = useMemo(() => Number(id), [id]);
  const dispatch = useDispatch();
  const { currentProduct, isLoading } = useSelector((s) => s.products);
  const { isAuthenticated, user } = useSelector((s) => s.auth || {});
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [ratingMeta, setRatingMeta] = useState({ averageRating: 0, totalReviews: 0 });
  const [canReview, setCanReview] = useState(false);
  const [reviewerNames, setReviewerNames] = useState({});
  const [visibleCount, setVisibleCount] = useState(3);
  const [recommendations, setRecommendations] = useState([]);
  const [loadingExtras, setLoadingExtras] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    if (!productId) return;
    dispatch(fetchProductById(productId));
  }, [dispatch, productId]);

  useEffect(() => {
    let cancelled = false;
    async function loadExtras() {
      try {
        setLoadingExtras(true);
        const [revRes, recRes, ratingRes, canRevRes] = await Promise.all([
          reviewAPI.getReviews(productId),
          productAPI.getRecommendations(productId),
          reviewAPI.getProductRating(productId),
          isAuthenticated ? reviewAPI.canReview(productId) : Promise.resolve({ data: false })
        ]);
        if (!cancelled) {
          setReviews(revRes.data || []);
          setRecommendations(recRes.data || []);
          if (ratingRes?.data) setRatingMeta(ratingRes.data);
          setCanReview(Boolean(canRevRes?.data));
        }
      } catch (_) {
        if (!cancelled) {
          setReviews([]);
          setRecommendations([]);
        }
      } finally {
        if (!cancelled) setLoadingExtras(false);
      }
    }
    if (productId) loadExtras();
    return () => {
      cancelled = true;
    };
  }, [productId, isAuthenticated]);

  useEffect(() => {
    (async () => {
      const missingUserIds = Array.from(new Set((reviews || []).map(r => r.userId))).filter(
        (uid) => uid && !reviewerNames[uid]
      );
      if (!missingUserIds.length) return;
      const updates = {};
      await Promise.all(
        missingUserIds.map(async (uid) => {
          try {
            const res = await userAPI.getUserById(uid);
            const u = res?.data;
            if (u) updates[uid] = u.name || `User ${uid}`;
          } catch {
            updates[uid] = `User ${uid}`;
          }
        })
      );
      if (Object.keys(updates).length) setReviewerNames((prev) => ({ ...prev, ...updates }));
    })();
  }, [reviews, reviewerNames]);

  const handleAddToCart = () => {
    if (!productId) return;
    dispatch(addToCart({ productId, quantity: 1 }));
  };

  const [wishLoading, setWishLoading] = useState(false);
  const [isWished, setIsWished] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        if (!productId || !isAuthenticated) { setIsWished(false); return; }
        const res = await productAPI.isInWishlist(productId);
        setIsWished(Boolean(res.data));
      } catch {
        setIsWished(false);
      }
    })();
  }, [productId, isAuthenticated]);

  const toggleWishlist = async () => {
    if (!productId || !isAuthenticated || wishLoading) return;
    try {
      setWishLoading(true);
      if (isWished) {
        await dispatch(removeFromWishlist(productId)).unwrap();
        setIsWished(false);
      } else {
        await dispatch(addToWishlist(productId)).unwrap();
        setIsWished(true);
      }
    } finally {
      setWishLoading(false);
    }
  };

  const galleryImages = useMemo(() => {
    const urls = currentProduct?.imageUrls || [];
    if (urls.length) return urls;
    return ['/api/placeholder/600/400'];
  }, [currentProduct]);

  useEffect(() => {
    setSelectedImageIndex(0);
  }, [galleryImages]);

  const offers = [
    { title: "Bank Offer", description: "5% cashback on Axis Bank Flipkart Debit Card up to ₹750 T&C" },
    { title: "Bank Offer", description: "5% cashback on Flipkart SBI Credit Card per calendar quarter T&C" },
    { title: "Bank Offer", description: "10% off up to ₹1,250 on SBI Credit Card Transactions and above T&C" },
    { title: "Bank Offer", description: "Extra ₹1,000 off on SBI Credit Card Transaction on orders" },
    { title: "Special Price", description: "Get extra 16% off T&C" },
  ];

  const returnPolicy = [
    "Hassle-free returns within 7 days under specific product and promotion conditions.",
    "Refunds for prepaid orders revert to the original payment method, while COD orders receive a wallet refund.",
    "Report defective, incorrect, or damaged items within 24 hours of delivery."
  ];

  return (
    <Box sx={{ width: '100%', minHeight: '100vh' }}>
      {isLoading ? (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      ) : currentProduct ? (
        <>
          {/* Main Product Section with increased height - removed background color */}
          <Box sx={{ height: '85vh', display: 'flex', flexDirection: 'column', mb: 2 }}>
            <Grid container sx={{ flex: 1, height: '100%' }}>
              {/* Image Gallery - Reduced Height */}
              <Grid item xs={12} md={6} sx={{ height: '100%', p: 2, display: 'flex', flexDirection: 'column' }}>
                <Paper variant="outlined" sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <Box sx={{ display: 'flex', gap: 1, flex: 1, height: '100%' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: 80, overflowY: 'auto' }}>
                      {galleryImages.slice(0, 6).map((src, idx) => (
                        <Box
                          key={idx}
                          sx={{
                            width: 64,
                            height: 64,
                            bgcolor: 'white',
                            borderRadius: 1,
                            overflow: 'hidden',
                            border: '1px solid',
                            borderColor: selectedImageIndex === idx ? 'primary.main' : 'divider',
                            cursor: 'pointer',
                            flexShrink: 0
                          }}
                          onClick={() => setSelectedImageIndex(idx)}
                        >
                          <img src={src} alt={`thumb-${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </Box>
                      ))}
                    </Box>
                    <Box sx={{ flex: 1, bgcolor: 'white', borderRadius: 1, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <img
                        src={galleryImages[selectedImageIndex]}
                        alt={currentProduct.name}
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    </Box>
                  </Box>
                </Paper>
              </Grid>

              {/* Product Details - Removed border */}
              <Grid item xs={12} md={6} sx={{ height: '100%', p: 2, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'auto' }}>
                  <Typography variant="h4" fontWeight={800} gutterBottom>
                    {currentProduct.name}
                  </Typography>
                  
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    Brand: {currentProduct.brand || '—'}
                  </Typography>
                  
                  <Box display="flex" alignItems="center" gap={1} mb={1}>
                    <Rating value={Number(ratingMeta.averageRating) || 0} precision={0.1} readOnly size="medium" />
                    <Typography variant="body1" color="text.secondary">({ratingMeta.totalReviews || 0} reviews)</Typography>
                  </Box>
                  
                  <Typography variant="h3" color="primary" fontWeight={900} gutterBottom>
                    ₹{currentProduct.price}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    {(currentProduct.colors || []).map((c) => (
                      <Chip key={c} label={c} size="medium" variant="outlined" />
                    ))}
                    {(currentProduct.size ? [currentProduct.size] : []).map((s) => (
                      <Chip key={s} label={`Size: ${s}`} size="medium" variant="outlined" />
                    ))}
                  </Box>
                  
                  <Typography variant="body1" sx={{ mb: 2, lineHeight: 1.5 }}>
                    {currentProduct.description || 'No description available.'}
                  </Typography>
                  
                  <Box sx={{ mb: 2, flexGrow: 1, maxHeight: 200, overflow: 'auto' }}>
                    <Typography variant="h6" fontWeight={700} gutterBottom>
                      Available Offers
                    </Typography>
                    <Stack spacing={0.5}>
                      {/* Display all offers instead of just the first 3 */}
                      {offers.map((offer, index) => (
                        <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 0.5, bgcolor: 'white', borderRadius: 1 }}>
                          <Typography variant="body2" fontWeight={600} color="black" sx={{ minWidth: '80px' }}>
                            {offer.title}:
                          </Typography>
                          <Typography 
                            variant="body2" 
                            color="text.secondary"
                            sx={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              display: '-webkit-box',
                              WebkitLineClamp: 1,
                              WebkitBoxOrient: 'vertical',
                            }}
                          >
                            {offer.description}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  </Box>
                  
                  {/* Returns Section */}
                  <Accordion sx={{ mb: 2, boxShadow: 'none', backgroundColor: 'white', '&:before': { display: 'none' } }}>
                    <AccordionSummary 
                      expandIcon={<ExpandMoreIcon />} 
                      sx={{ 
                        padding: '8px 0', 
                        minHeight: 'auto',
                        '& .MuiAccordionSummary-content': { margin: '0' }
                      }}
                    >
                      <Typography variant="h6" fontWeight={700}>Returns</Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ padding: '8px 0' }}>
                      <Stack spacing={1}>
                        {returnPolicy.map((policy, index) => (
                          <Box key={index} sx={{ display: 'flex', gap: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                              {index + 1}.
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {policy}
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    </AccordionDetails>
                  </Accordion>
                  
                  <Box sx={{ display: 'flex', gap: 2, mt: 'auto', alignItems: 'center' }}>
                    <Button
                      variant="contained"
                      color="warning"
                      size="large"
                      startIcon={<CartIcon />}
                      onClick={handleAddToCart}
                      sx={{ flex: 1, height: 48, fontSize: '1rem' }}
                    >
                      Add to Cart
                    </Button>
                    <Button
                      variant={isWished ? 'contained' : 'outlined'}
                      color="warning"
                      size="large"
                      startIcon={isWished ? <WishFilled /> : <WishIcon />}
                      onClick={toggleWishlist}
                      disabled={wishLoading}
                      sx={{
                        flex: 1,
                        height: 48,
                        fontSize: '1rem',
                        '&:hover': isWished ? {} : { backgroundColor: 'warning.main', color: 'white' }
                      }}
                    >
                      {isWished ? 'Wishlisted' : 'Wishlist'}
                    </Button>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Box>

          {/* Similar Products Section - Separate from main product */}
          <Box sx={{ p: 3, bgcolor: 'white', mt: 2 }}>
            <Typography variant="h5" fontWeight={800} gutterBottom>
              Similar Products
            </Typography>
            {loadingExtras ? (
              <Box display="flex" justifyContent="center" py={3}><CircularProgress size={20} /></Box>
            ) : (
              <Grid container spacing={2}>
                {(recommendations || []).slice(0, 8).map((p) => (
                  <Grid key={p.id} item xs={12} sm={6} md={3}>
                    <ProductCard product={p} />
                  </Grid>
                ))}
                {!recommendations?.length && (
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">No recommendations.</Typography>
                  </Grid>
                )}
              </Grid>
            )}
          </Box>

          {/* Reviews Section - Separate from main product */}
          <Box sx={{ p: 3, bgcolor: 'white', mt: 2 }}>
            <Typography variant="h5" fontWeight={800} gutterBottom>
              Ratings & Reviews
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Rating value={Number(ratingMeta.averageRating) || 0} precision={0.1} readOnly size="large" />
              <Typography variant="body1" color="text.secondary">Average based on {ratingMeta.totalReviews || 0} reviews</Typography>
            </Box>
            {canReview && (
              <ReviewComposer
                productId={productId}
                userId={user?.id}
                onCreated={(r) => {
                  setReviews([r, ...reviews]);
                  dispatch(showSnackbar({ message: 'Review submitted successfully', severity: 'success' }));
                }}
                onError={(msg) => dispatch(showSnackbar({ message: msg || 'Failed to submit review', severity: 'error' }))}
              />
            )}
            {loadingExtras ? (
              <Box display="flex" justifyContent="center" py={3}><CircularProgress size={20} /></Box>
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {(reviews || []).slice(0, visibleCount).map((r, index) => (
                  <React.Fragment key={r.id}>
                    <ReviewItem
                      review={r}
                      reviewerName={reviewerNames[r.userId]}
                      currentUserId={user?.id}
                      productId={productId}
                      onUpdated={(updated) => {
                        setReviews((list) => list.map((x) => x.id === updated.id ? updated : x));
                        dispatch(showSnackbar({ message: 'Review updated', severity: 'success' }));
                      }}
                      onUpdateError={(msg) => dispatch(showSnackbar({ message: msg || 'Failed to update review', severity: 'error' }))}
                    />
                    {index < reviews.slice(0, visibleCount).length - 1 && (
                      <Divider sx={{ borderWidth: '0.5px', borderColor: 'grey.300' }} />
                    )}
                  </React.Fragment>
                ))}
                {!reviews?.length && (
                  <Typography variant="body2" color="text.secondary">No reviews yet.</Typography>
                )}
                {!!reviews?.length && reviews.length > visibleCount && (
                  <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
                    <Button size="small" variant="outlined" onClick={() => setVisibleCount((c) => c + 3)}>Read more</Button>
                  </Box>
                )}
                {!!reviews?.length && visibleCount > 3 && (
                  <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <Button size="small" variant="text" onClick={() => setVisibleCount(3)}>Show less</Button>
                  </Box>
                )}
              </Box>
            )}
          </Box>
        </>
      ) : (
        <Typography variant="body1" color="text.secondary">Product not found.</Typography>
      )}
    </Box>
  );
};

export default ProductDetailPage;

const ReviewItem = ({ review, reviewerName, currentUserId, productId, onUpdated, onUpdateError }) => {
  const isOwner = currentUserId && review.userId === currentUserId;
  const [editing, setEditing] = useState(false);
  const [editRating, setEditRating] = useState(Number(review.rating) || 0);
  const [editComment, setEditComment] = useState(review.comment || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    try {
      setSaving(true);
      const payload = { productId, userId: currentUserId, rating: editRating, comment: editComment };
      const res = await reviewAPI.updateReview(review.id, payload);
      onUpdated && res?.data && onUpdated(res.data);
      setEditing(false);
    } catch (e) {
      onUpdateError && onUpdateError(e?.response?.data?.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ p: 2, bgcolor: 'white', borderRadius: 1 }}>
      <Box display="flex" gap={1.5}>
        <Avatar sx={{ width: 32, height: 32, fontSize: 14 }}>
          {(reviewerName || 'U').charAt(0).toUpperCase()}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box display="flex" alignItems="center" gap={1}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{reviewerName || `User ${review.userId}`}</Typography>
            {editing ? (
              <Rating value={editRating} onChange={(_, v) => setEditRating(v)} size="small" />
            ) : (
              <Rating value={Number(review.rating) || 0} readOnly size="small" />
            )}
            {review.reviewDate && (
              <Typography variant="caption" color="text.secondary">{new Date(review.reviewDate).toLocaleDateString()}</Typography>
            )}
            {isOwner && (
              <Box sx={{ ml: 'auto' }}>
                {editing ? (
                  <>
                    <IconButton size="small" onClick={() => setEditing(false)} disabled={saving}><CloseIcon fontSize="small" /></IconButton>
                    <IconButton size="small" onClick={handleSave} disabled={saving}><SaveIcon fontSize="small" /></IconButton>
                  </>
                ) : (
                  <IconButton size="small" onClick={() => setEditing(true)}><EditIcon fontSize="small" /></IconButton>
                )}
              </Box>
            )}
          </Box>
          {editing ? (
            <TextField size="small" fullWidth multiline minRows={2} value={editComment} onChange={(e) => setEditComment(e.target.value)} sx={{ mt: 0.5 }} />
          ) : (
            <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5, lineHeight: 1.5 }}>
              {review.comment || review.content || ''}
            </Typography>
          )}
        </Box>
      </Box>
    </Box>
  );
};

const ReviewComposer = ({ productId, userId, onCreated, onError }) => {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!productId || !userId || !rating) return;
    try {
      setLoading(true);
      const payload = { productId, userId, rating, comment };
      const res = await reviewAPI.createReview(payload);
      if (res?.data && onCreated) onCreated(res.data);
      setRating(0); setTitle(''); setComment('');
    } catch (e) {
      onError && onError(e?.response?.data?.message);
    } finally { setLoading(false); }
  };

  return (
    <Box sx={{ p: 2, mb: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
      <Typography variant="h6" sx={{ mb: 1, fontWeight: 700 }}>Write a review</Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
        <Rating value={rating} onChange={(_, v) => setRating(v)} size="large" />
      </Box>
      <TextField 
        size="medium" 
        fullWidth 
        multiline 
        minRows={3} 
        placeholder="Share details about your experience" 
        value={comment} 
        onChange={(e) => setComment(e.target.value)} 
        sx={{ mb: 1 }}
      />
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="contained" onClick={handleCreate} disabled={loading || !rating}>Submit Review</Button>
      </Box>
    </Box>
  );
};