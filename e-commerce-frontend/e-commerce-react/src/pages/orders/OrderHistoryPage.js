import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  Box, 
  Typography, 
  Paper, 
  Divider, 
  CircularProgress, 
  Avatar, 
  Button, 
  Chip, 
  Card, 
  CardContent, 
  Stepper, 
  Step, 
  StepLabel,
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  TextField,   
  Stack,
  CardHeader,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  useTheme
} from '@mui/material';
import { 
  LocalShipping, 
  CheckCircle, 
  Cancel, 
  AssignmentReturn, 
  Message as MessageIcon,  
  TrackChanges,
  Receipt,
  Schedule,
  Done,
  Timeline,
  AttachMoney,
  ShoppingCart,
  Inventory,
  Home,
  AccessTime,
  AccountBalanceWallet,
  LocalMall,
  ArrowForward
} from '@mui/icons-material';
import { fetchOrders } from '../../store/slices/orderSlice';
import { productAPI, returnAPI } from '../../services/api';
import { showSnackbar } from '../../store/slices/uiSlice';
import MessagingButton from '../../components/messaging/MessagingButton';

const OrderHistoryPage = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { orders, isLoading } = useSelector((s) => s.orders);
  const { user } = useSelector((s) => s.auth || {});
  const [imageByProductId, setImageByProductId] = useState({});
  const [returnDialogOpen, setReturnDialogOpen] = useState(false);
  const [trackingDialogOpen, setTrackingDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedTrackingOrder, setSelectedTrackingOrder] = useState(null);
  const [returnReason, setReturnReason] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = user?.id ? { userId: user.id, size: 50, sort: 'orderDate,desc' } : { size: 50, sort: 'orderDate,desc' };
    dispatch(fetchOrders(params));
  }, [dispatch, user]);

  // Fallback: fetch product images for items missing productImage
  useEffect(() => {
    const items = (orders || []).flatMap((o) => o.orderItems || o.items || []);
    const missingIds = items
      .filter((it) => !it.productImage && it.productId && !imageByProductId[it.productId])
      .map((it) => it.productId);
    const uniqueIds = Array.from(new Set(missingIds));
    if (uniqueIds.length === 0) return;
    (async () => {
      const updates = {};
      for (const id of uniqueIds) {
        try {
          const res = await productAPI.getProductById(id);
          const urls = res.data?.imageUrls || [];
          if (urls.length > 0) updates[id] = urls[0];
        } catch (_) {}
      }
      if (Object.keys(updates).length) setImageByProductId((prev) => ({ ...prev, ...updates }));
    })();
  }, [orders, imageByProductId]);

  const handleReturnRequest = (order) => {
    setSelectedOrder(order);
    setSelectedItem(null); // No specific item selected for whole order return
    setReturnDialogOpen(true);
  };

  const submitReturnRequest = async () => {
    if (!returnReason.trim()) {
      dispatch(showSnackbar({ message: 'Please provide a reason for return', severity: 'warning' }));
      return;
    }

    try {
      setLoading(true);
      // For whole order return, we don't specify orderItemId
      await returnAPI.requestReturn(selectedOrder.id, {
        reason: returnReason
      });
      dispatch(showSnackbar({ message: 'Return request submitted successfully', severity: 'success' }));
      setReturnDialogOpen(false);
      setReturnReason('');
      // Refresh orders
      const params = user?.id ? { userId: user.id, size: 50, sort: 'orderDate,desc' } : { size: 50, sort: 'orderDate,desc' };
      dispatch(fetchOrders(params));
    } catch (error) {
      dispatch(showSnackbar({ message: String(error), severity: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  const canReturnOrder = (order) => {
    return order.status === 'DELIVERED' && 
           !(order.orderItems || order.items || []).some(item => item.returnRequest);
  };

  const openTrackingDialog = (order) => {
    setSelectedTrackingOrder(order);
    setTrackingDialogOpen(true);
  };

  const navigateToProduct = (productId) => {
    navigate(`/products/${productId}`);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PENDING': return <Schedule sx={{ color: '#ff9800' }} />;
      case 'CONFIRMED': return <CheckCircle sx={{ color: '#2196f3' }} />;
      case 'SHIPPED': return <LocalShipping sx={{ color: '#9c27b0' }} />;
      case 'DELIVERED': return <Done sx={{ color: '#4caf50' }} />;
      case 'CANCELLED': return <Cancel sx={{ color: '#f44336' }} />;
      case 'REFUNDED': return <AttachMoney sx={{ color: '#4caf50' }} />;
      default: return <CheckCircle sx={{ color: '#2196f3' }} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'warning';
      case 'CONFIRMED': return 'info';
      case 'SHIPPED': return 'primary';
      case 'DELIVERED': return 'success';
      case 'CANCELLED': return 'error';
      case 'REFUNDED': return 'success';
      default: return 'default';
    }
  };

  const getOrderProgress = (order) => {
    const steps = [
      { 
        label: 'Order Placed', 
        status: 'completed', 
        date: order.orderDate,
        icon: <ShoppingCart />,
        description: 'Your order has been successfully placed'
      },
      { 
        label: 'Confirmed', 
        status: order.status === 'PENDING' ? 'pending' : 'completed', 
        date: order.confirmedAt,
        icon: <Receipt />,
        description: 'Seller has confirmed your order'
      },
      { 
        label: 'Shipped', 
        status: ['SHIPPED', 'DELIVERED', 'REFUNDED'].includes(order.status) ? 'completed' : 'pending', 
        date: order.shippedAt,
        icon: <Inventory />,
        description: 'Your order is on its way'
      },
      { 
        label: 'Delivered', 
        status: ['DELIVERED', 'REFUNDED'].includes(order.status) ? 'completed' : 'pending', 
        date: order.deliveredAt,
        icon: <Home />,
        description: 'Order delivered successfully'
      },
    ];

    // Add return/refund steps if applicable
    const hasReturnRequest = order.orderItems?.some(item => item.returnRequest);
    if (hasReturnRequest) {
      steps.push({
        label: 'Return Requested',
        status: 'completed',
        date: order.orderItems?.find(item => item.returnRequest)?.returnRequest?.requestDate,
        icon: <AssignmentReturn />,
        description: 'Return request submitted'
      });
      
      const returnStatus = order.orderItems?.find(item => item.returnRequest)?.returnRequest?.status;
      if (returnStatus === 'APPROVED') {
        steps.push({
          label: 'Return Approved',
          status: 'completed',
          date: order.orderItems?.find(item => item.returnRequest)?.returnRequest?.approvedDate,
          icon: <CheckCircle />,
          description: 'Return request approved'
        });
      }
    }

    return steps;
  };

  const getProgressPercentage = (order) => {
    const steps = getOrderProgress(order);
    const completedSteps = steps.filter(step => step.status === 'completed').length;
    return (completedSteps / steps.length) * 100;
  };

  // Generate a user-friendly order ID from the database ID
  const getDisplayOrderId = (orderId) => {
    // Convert to string and take last 6 digits, pad with leading zeros if needed
    const idStr = String(orderId);
    return `Order`;
  };

  return (
    <Box sx={{ 
      py: 4, 
      px: 2, 
      maxWidth: '1200px', 
      mx: 'auto',
      backgroundImage: `linear-gradient(to bottom, ${theme.palette.background.default}, ${theme.palette.background.paper})`,
      minHeight: 'calc(100vh - 64px)'
    }}>
      {/* Header */}
      <Box sx={{ 
        mb: 2, 
        textAlign: 'center',
        position: 'relative'
      }}>
        <Typography 
          variant="h3" 
          component="h1" 
          fontWeight={700} 
          gutterBottom 
          sx={{ 
            color: theme.palette.text.primary,
            textShadow: '1px 1px 2px rgba(0,0,0,0.1)',
            mb: 1
          }}
        >
          Order History
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: '600px', mx: 'auto' }}>
          Track your orders, manage returns, and view your purchase history all in one place
        </Typography>
      </Box>

      {/* Loading State */}
      {isLoading && (
        <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" gap={2} mb={6} p={4} sx={{ 
          bgcolor: 'background.paper', 
          borderRadius: 3, 
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          maxWidth: '500px',
          mx: 'auto'
        }}>
          <CircularProgress size={48} thickness={4} />
          <Typography variant="h6" fontWeight={500}>Loading your orders...</Typography>
          <Typography variant="body2" color="text.secondary">Please wait while we fetch your order information</Typography>
        </Box>
      )}

      {/* Orders List */}
      {orders && orders.length > 0 ? (
        <Stack spacing={2}>
          {orders.map((order) => (
            <Card 
              key={order.id} 
              elevation={0}
              sx={{ 
                borderRadius: 3, 
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                border: '1px solid rgba(0,0,0,0.06)',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                '&:hover': {
                  boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
                  transform: 'translateY(-4px)'
                }
              }}
            >
              <CardHeader
                avatar={
                  <Avatar 
                    variant="rounded" 
                    sx={{ 
                      bgcolor: theme.palette.primary.main + '20',
                      color: theme.palette.primary.main,
                      width: 56,
                      height: 56
                    }}
                  >
                    <LocalMall />
                  </Avatar>
                }
                title={
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="h5" fontWeight={600}>
                      {getDisplayOrderId(order.id)}
                    </Typography>
                    <Box display="flex" gap={1}>
                      <Chip 
                        icon={getStatusIcon(order.status)}
                        label={order.status}
                        color={getStatusColor(order.status)}
                        variant="outlined"
                        size="medium"
                        sx={{ fontWeight: 600 }}
                      />
                      {canReturnOrder(order) && (
                        <Button
                          variant="outlined"
                          startIcon={<AssignmentReturn />}
                          onClick={() => handleReturnRequest(order)}
                          size="small"
                          sx={{ 
                            borderRadius: 2,
                            textTransform: 'none',
                            fontWeight: 600,
                            minWidth: '100px'
                          }}
                        >
                          Return
                        </Button>
                      )}
                    </Box>
                  </Box>
                }
                subheader={
                  <Box display="flex" alignItems="center" gap={1} mt={1}>
                    <AccessTime fontSize="small" color="disabled" />
                    <Typography variant="body2" color="text.secondary">
                      Placed on {new Date(order.orderDate || order.createdAt || Date.now()).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </Typography>
                  </Box>
                }
              />

              <Divider />

              <CardContent sx={{ p: 1 }}>
                {/* Order Summary */}
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="h6" fontWeight={600} display="flex" alignItems="center" gap={1}>
                    <AccountBalanceWallet color="primary" />
                    Total: ₹{order.totalPrice || order.total}
                  </Typography>
                  <Button
                    variant="contained"
                    onClick={() => openTrackingDialog(order)}
                    size="medium"
                    startIcon={<TrackChanges />}
                    sx={{ 
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600,
                      px: 3,
                      py: 1
                    }}
                  >
                    Track Order
                  </Button>
                </Box>

                {/* Items List */}
                <Typography variant="subtitle1" fontWeight={600} mb={0.5} display="flex" alignItems="center" gap={1}>
                  <ShoppingCart fontSize="small" />
                  Order Items
                </Typography>
                <List sx={{ mb: 0 }}>
                  {(order.orderItems || order.items || []).map((item) => (
                    <ListItem 
                      key={item.id} 
                      sx={{ 
                        px: 0, 
                        py: 1,
                        borderBottom: '1px dashed rgba(0,0,0,0.08)',
                        '&:last-child': { borderBottom: 'none' }
                      }}
                    >
                      <ListItemAvatar sx={{ marginRight: 2 }}>
                        <Avatar 
                          variant="rounded" 
                          src={item.productImage || imageByProductId[item.productId] || ''} 
                          alt={item.productName} 
                          sx={{ 
                            width: 64, 
                            height: 64, 
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                            cursor: 'pointer',
                            transition: 'transform 0.2s',
                            '&:hover': {
                              transform: 'scale(1.05)'
                            }
                          }}
                          onClick={() => navigateToProduct(item.productId)}
                        />
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box 
                            component="div" 
                            onClick={() => navigateToProduct(item.productId)}
                            sx={{ 
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5,
                              '&:hover': {
                                '& .product-name': {
                                  color: theme.palette.primary.main,
                                  textDecoration: 'underline'
                                },
                                '& .arrow-icon': {
                                  opacity: 1,
                                  transform: 'translateX(2px)'
                                }
                              }
                            }}
                          >
                            <Typography 
                              className="product-name"
                              variant="subtitle1" 
                              fontWeight={600}
                              sx={{ transition: 'color 0.2s, text-decoration 0.2s' }}
                            >
                              {item.productName}
                            </Typography>
                            <ArrowForward 
                              className="arrow-icon"
                              fontSize="small" 
                              sx={{ 
                                opacity: 0, 
                                transition: 'opacity 0.2s, transform 0.2s',
                                color: theme.palette.primary.main
                              }} 
                            />
                          </Box>
                        }
                        secondary={
                          <Box sx={{ mt: 0.5 }}>
                            <Typography variant="body2" color="text.secondary">
                              Qty: {item.quantity} × ₹{item.price}
                            </Typography>
                            <Typography variant="body2" fontWeight={600} color="primary">
                              Total: ₹{Number(item.price) * Number(item.quantity)}
                            </Typography>
                          </Box>
                        }
                      />
                      <ListItemSecondaryAction>
                        <Box display="flex" flexDirection="column" gap={1}>
                          {item.sellerId && (
                            <MessagingButton 
                              sellerId={item.sellerId}
                              orderId={order.id}
                              productId={item.productId}
                              variant="button"
                              sx={{ 
                                borderRadius: 2,
                                textTransform: 'none',
                                fontWeight: 600,
                                minWidth: '120px'
                              }}
                            />
                          )}
                        </Box>
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          ))}
        </Stack>
      ) : (
        <Paper 
          variant="outlined" 
          sx={{ 
            p: 8, 
            textAlign: 'center', 
            borderRadius: 4,
            background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
            boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
            maxWidth: '600px',
            mx: 'auto',
            mt: 6
          }}
        >
          <Avatar 
            sx={{ 
              width: 100, 
              height: 100, 
              bgcolor: theme.palette.primary.main + '15',
              color: theme.palette.primary.main,
              fontSize: '48px',
              mx: 'auto',
              mb: 3,
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
            }}
          >
            <ShoppingCart />
          </Avatar>
          <Typography variant="h4" color="text.primary" gutterBottom fontWeight={600}>
            No orders found
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            You haven't placed any orders yet. Start shopping to see your orders here.
          </Typography>
          <Button 
            variant="contained" 
            size="large"
            onClick={() => navigate('/products')}
            sx={{ 
              borderRadius: 3,
              textTransform: 'none',
              fontWeight: 600,
              px: 4,
              py: 1.5
            }}
          >
            Start Shopping
          </Button>
        </Paper>
      )}

      {/* Return Request Dialog */}
      <Dialog 
        open={returnDialogOpen} 
        onClose={() => setReturnDialogOpen(false)} 
        maxWidth="sm" 
        fullWidth
        PaperProps={{
          sx: { 
            borderRadius: 3,
            boxShadow: '0 10px 40px rgba(0,0,0,0.12)'
          }
        }}
      >
        <DialogTitle sx={{ 
          background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
          color: 'white',
          py: 3,
          px: 4,
          '& .MuiTypography-root': {
            fontWeight: 600,
            fontSize: '1.25rem'
          }
        }}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}>
              <AssignmentReturn />
            </Avatar>
            <Typography>Request Return - {getDisplayOrderId(selectedOrder?.id)}</Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ p: 4 }}>
          {selectedOrder && (
            <Paper variant="outlined" sx={{ p: 3, mb: 4, borderRadius: 2, borderColor: theme.palette.primary.main + '30' }}>
              <Typography variant="h6" fontWeight={600} color="text.primary" mb={1}>
                Order Total: ₹{selectedOrder.totalPrice || selectedOrder.total}
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                This return request will apply to all items in this order.
              </Typography>
            </Paper>
          )}
          <Typography variant="subtitle1" fontWeight={600} mb={2}>
            Reason for return
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={4}
            value={returnReason}
            onChange={(e) => setReturnReason(e.target.value)}
            placeholder="Please provide a detailed reason for returning this order..."
            variant="outlined"
            sx={{ 
              borderRadius: 2,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2
              }
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0, gap: 2 }}>
          <Button 
            onClick={() => setReturnDialogOpen(false)}
            variant="outlined"
            sx={{ 
              borderRadius: 2, 
              textTransform: 'none', 
              fontWeight: 600,
              px: 3,
              py: 1
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={submitReturnRequest} 
            variant="contained" 
            disabled={loading || !returnReason.trim()}
            sx={{ 
              borderRadius: 2, 
              textTransform: 'none', 
              fontWeight: 600,
              px: 3,
              py: 1
            }}
          >
            {loading ? 'Submitting...' : 'Submit Return Request'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Order Tracking Dialog */}
      <Dialog 
        open={trackingDialogOpen} 
        onClose={() => setTrackingDialogOpen(false)} 
        maxWidth="sm" 
        fullWidth
        PaperProps={{
          sx: { 
            borderRadius: 3,
            boxShadow: '0 10px 40px rgba(0,0,0,0.12)'
          }
        }}
      >
        <DialogTitle sx={{ 
          background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
          color: 'white',
          py: 3,
          px: 4,
          '& .MuiTypography-root': {
            fontWeight: 600,
            fontSize: '1.25rem'
          }
        }}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}>
              <Timeline />
            </Avatar>
            <Typography>Order Tracking - {getDisplayOrderId(selectedTrackingOrder?.id)}</Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ p: 4 }}>
          {selectedTrackingOrder && (
            <Stepper orientation="vertical" activeStep={getOrderProgress(selectedTrackingOrder).filter(s => s.status === 'completed').length - 1}>
              {getOrderProgress(selectedTrackingOrder).map((step, index) => (
                <Step key={step.label}>
                  <StepLabel
                    icon={step.status === 'completed' ? 
                      <CheckCircle sx={{ color: theme.palette.success.main }} /> : 
                      <Schedule sx={{ color: theme.palette.grey[400] }} />
                    }
                    optional={
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          {step.description}
                        </Typography>
                        {step.date && (
                          <Typography variant="caption" color="text.secondary">
                            {new Date(step.date).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </Typography>
                        )}
                      </Box>
                    }
                  >
                    <Typography variant="subtitle1" fontWeight={600}>
                      {step.label}
                    </Typography>
                  </StepLabel>
                </Step>
              ))}
            </Stepper>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button 
            onClick={() => setTrackingDialogOpen(false)}
            variant="contained"
            sx={{ 
              borderRadius: 2, 
              textTransform: 'none', 
              fontWeight: 600,
              px: 3,
              py: 1
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default OrderHistoryPage;