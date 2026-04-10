import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, TextField, Button, IconButton, Chip, Divider, Avatar, Grid, Card, CardContent, Select, MenuItem, FormControl, InputLabel, Menu, MenuItem as MuiMenuItem, InputAdornment, LinearProgress, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, ToggleButton, ToggleButtonGroup, Stepper, Step, StepLabel, Dialog, DialogTitle, DialogContent } from '@mui/material';
import { Search as SearchIcon, Refresh as RefreshIcon, Visibility as ViewIcon, Edit as EditIcon, MoreVert as MoreIcon, Check as ApproveIcon, Close as RejectIcon, AssignmentReturn as ProcessIcon, LocalShipping as ShippedIcon, Inventory as ConfirmedIcon, DeliveryDining as DeliveredIcon, Pending as PendingIcon, Cancel as CancelIcon, ViewList as ViewListIcon, ViewModule as ViewModuleIcon, Close as CloseIcon } from '@mui/icons-material';
import { authAPI, orderAPI, returnAPI } from '../../services/api';
import { showSnackbar } from '../../store/slices/uiSlice';
import { useDispatch } from 'react-redux';
import Modal from '../../components/ui/Modal';
import MessagingButton from '../../components/messaging/MessagingButton';
import MessagingPage from '../../components/messaging/MessagingPage';
import MessageIcon from '@mui/icons-material/Message';
// Removed Import/Export per requirements

// Returns a light transparent background color based on order status
const getStatusBgColor = (status) => {
  switch (status) {
    case 'PENDING': return 'rgba(255, 255, 255, 1)'; // amber
    case 'CONFIRMED': return 'rgba(255, 255, 255, 1)'; // green
    case 'SHIPPED': return 'rgba(255, 255, 255, 1)'; // blue
    case 'DELIVERED': return 'rgba(255, 255, 255, 1)'; // green
    case 'CANCELLED': return 'rgba(255, 175, 175, 0.2)'; // red
    default: return 'rgba(255, 255, 255, 0)';
  }
};

// Returns a dark border color based on order status
const getStatusBorderColor = (status) => {
  switch (status) {
    case 'PENDING': return '#d6b658ff'; // amber
    case 'CONFIRMED': return '#2f9b35ff'; // dark green
    case 'SHIPPED': return '#5badffff'; // dark blue
    case 'DELIVERED': return '#9d9d9dff'; // dark green
    case 'CANCELLED': return '#ff7171ff'; // dark red
    default: return '#BDBDBD';
  }
};

// Returns a light color for status icons
const getStatusIconColor = (status) => {
  switch (status) {
    case 'PENDING': return '#ffcc80'; // light amber
    case 'CONFIRMED': return '#81c784'; // light green
    case 'SHIPPED': return '#64b5f6'; // light blue
    case 'DELIVERED': return '#606060ff'; // light green
    case 'CANCELLED': return '#ef9a9a'; // light red
    default: return '#BDBDBD';
  }
};

// Returns a light color for status bar
const getStatusBarColor = (status) => {
  switch (status) {
    case 'PENDING': return '#fff3e0'; // very light amber
    case 'CONFIRMED': return '#e8f5e9'; // very light green
    case 'SHIPPED': return '#e3f2fd'; // very light blue
    case 'DELIVERED': return '#dfe0dfff'; // very light green
    case 'CANCELLED': return '#ffebee'; // very light red
    default: return '#f5f5f5';
  }
};

// Returns status icon based on status
const getStatusIcon = (status) => {
  switch (status) {
    case 'PENDING': return <PendingIcon />;
    case 'CONFIRMED': return <ConfirmedIcon />;
    case 'SHIPPED': return <ShippedIcon />;
    case 'DELIVERED': return <DeliveredIcon />;
    case 'CANCELLED': return <CancelIcon />;
    default: return null;
  }
};

// Returns step color based on status
const getStepColor = (status, currentStatus) => {
  if (currentStatus === 'CANCELLED') {
    return status === 'CANCELLED' ? 'error' : 'default';
  }
  
  const statusOrder = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];
  const currentIndex = statusOrder.indexOf(currentStatus);
  const stepIndex = statusOrder.indexOf(status);
  
  if (stepIndex <= currentIndex) {
    switch (status) {
      case 'PENDING': return 'warning';
      case 'CONFIRMED': return 'success';
      case 'SHIPPED': return 'info';
      case 'DELIVERED': return 'success';
      default: return 'default';
    }
  }
  return 'default';
};

const SellerOrdersPage = () => {
  const dispatch = useDispatch();
  const [orders, setOrders] = useState([]);
  const [sellerId, setSellerId] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [menuOrder, setMenuOrder] = useState(null);
  const [viewMode, setViewMode] = useState('card'); // 'card' or 'table'
  const [messagingOpen, setMessagingOpen] = useState(false);
  const [messagingTarget, setMessagingTarget] = useState(null);
  

  const handleMessageBuyer = (order) => {
    setMessagingTarget({
      buyerId: order.userId,
      orderId: order.id
    });
    setMessagingOpen(true);
    handleMenuClose();
  };

  const loadSellerIdentity = async () => {
    try {
      const res = await authAPI.getCurrentUser();
      const id = res.data?.id || res.data?.userId || null;
      setSellerId(id);
    } catch (e) {
      console.warn('Could not load current user:', e);
    }
  };

  const loadOrders = async () => {
    try {
      setLoading(true);
      if (!sellerId) return;
      const res = await orderAPI.getOrdersBySeller(sellerId, { size: 100, sort: 'orderDate,desc' });
      const data = res.data;
      const sellerOrders = Array.isArray(data) ? data : (data?.content || []);
      setOrders(sellerOrders);
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSellerIdentity();
  }, []);

  useEffect(() => {
    if (sellerId) {
      loadOrders();
    }
  }, [sellerId]);

  const handleSearch = async (e) => {
    e.preventDefault();
    await loadOrders();
  };

  const openOrderDetails = (order) => {
    setSelectedOrder(order);
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await orderAPI.updateOrderStatus(orderId, { status: newStatus });
      dispatch(showSnackbar({ message: `Order status updated to ${newStatus}`, severity: 'success' }));
      loadOrders();
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'warning';
      case 'CONFIRMED': return 'success';
      case 'SHIPPED': return 'info';
      case 'DELIVERED': return 'success';
      case 'CANCELLED': return 'error';
      default: return 'default';
    }
  };

  const getSellerItems = (order) => {
    if (!sellerId) return [];
    return order.orderItems?.filter(item => Number(item.sellerId) === Number(sellerId)) || [];
  };

  const calculateSellerRevenue = (order) => {
    const sellerItems = getSellerItems(order);
    return sellerItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handleMenuClick = (event, order) => {
    setAnchorEl(event.currentTarget);
    setMenuOrder(order);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuOrder(null);
  };

  const approveReturn = async (returnRequestId) => {
    try {
      await orderAPI.approveReturn(returnRequestId);
      dispatch(showSnackbar({ message: 'Return approved', severity: 'success' }));
      loadOrders();
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const rejectReturn = async (returnRequestId) => {
    try {
      await orderAPI.rejectReturn(returnRequestId);
      dispatch(showSnackbar({ message: 'Return rejected', severity: 'warning' }));
      loadOrders();
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const processReturn = async (returnRequestId, condition) => {
    try {
      await returnAPI.processReturn(returnRequestId, condition);
      dispatch(showSnackbar({ message: `Return processed - Item condition: ${condition}`, severity: 'success' }));
      loadOrders();
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.customerName?.toLowerCase().includes(search.toLowerCase()) ||
                         order.customerEmail?.toLowerCase().includes(search.toLowerCase()) ||
                         order.id?.toString().includes(search);
    
    const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleViewModeChange = (event, newMode) => {
    if (newMode !== null) {
      setViewMode(newMode);
    }
  };

  const getStatusStepIndex = (status) => {
    switch (status) {
      case 'PENDING': return 0;
      case 'CONFIRMED': return 1;
      case 'SHIPPED': return 2;
      case 'DELIVERED': return 3;
      case 'CANCELLED': return 0;
      default: return 0;
    }
  };

  return (
    <Box sx={{ py: 0 }}>
      <Box display="flex" alignItems="center" gap={2} mb={2}>
        <Typography variant="h4" sx={{ flex: 1 }}>Orders</Typography>
      </Box>

      <Grid container spacing={3} alignItems="center" mb={2} sx={{ width: '100%' }}>
        <Grid item xs={12} md={9}>
          <Box component="form" onSubmit={handleSearch}>
            <TextField 
              fullWidth 
              placeholder="Search orders by customer name, email, or order ID" 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
              variant="outlined"
              sx={{
                borderRadius: '3px',
                '& .MuiOutlinedInput-root': {
                  borderRadius: '3px',
                  height: 45, // Match the height of other components
                  '& fieldset': {
                    border: '1px solid rgba(99, 99, 99, 0.76)',
                  },
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                  '&:hover': {
                    boxShadow: '0 6px 16px rgba(0, 0, 0, 0.15)',
                  },
                },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton 
                       type="submit"
                        sx={{ 
                        color: 'rgba(0, 0, 0, 0.54)',
                          '&:hover': {
                           color: 'rgba(0, 0, 0, 0.87)',
                             },
                       }}
                    >
                     <SearchIcon />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Box>
        </Grid>
        <Grid item xs={12} md={3}>
          <Grid container spacing={3}>
            <Grid item xs={8}>
              <FormControl fullWidth>
                <InputLabel>Status Filter</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status Filter"
                  onChange={(e) => setStatusFilter(e.target.value)}
                  sx={{
                    borderRadius: '3px',
                    height: 45, // Match the height of other components
                    '& .MuiOutlinedInput-notchedOutline': {
                      border: '1px solid rgba(99, 99, 99, 0.76)',
                    },
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                    '&:hover': {
                      boxShadow: '0 6px 16px rgba(0, 0, 0, 0.15)',
                    },
                    '& .MuiSelect-select': {
                      borderRadius: '3px',
                    },
                  }}
                >
                  <MenuItem value="ALL">All Orders</MenuItem>
                  <MenuItem value="PENDING">Pending</MenuItem>
                  <MenuItem value="CONFIRMED">Confirmed</MenuItem>
                  <MenuItem value="SHIPPED">Shipped</MenuItem>
                  <MenuItem value="DELIVERED">Delivered</MenuItem>
                  <MenuItem value="CANCELLED">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={4} sx={{ display: 'flex', gap: 1 }}>
              <ToggleButtonGroup
                value={viewMode}
                exclusive
                onChange={handleViewModeChange}
                aria-label="view mode"
                size="small"
                sx={{
                      '& .MuiToggleButton-root': {
                        height: '45px',
                        minWidth: '40px',
                        padding: '0',
                        borderRadius: '3px',
                        border: '1px solid rgba(0, 0, 0, 0.12)',
                        '&:not(:last-child)': {
                              borderRight: '1px solid rgba(0, 0, 0, 0.12)',
                        },
                          '&:hover': {
                                backgroundColor: 'rgba(0, 0, 0, 0.04)',
                          },
                          '&.Mui-selected': {
                                backgroundColor: 'primary.main',
                                color: 'white',
                          '&:hover': {
                                backgroundColor: 'primary.dark',
                      },
                      },
                  },
                }}
              >
                <ToggleButton value="card" aria-label="card view">
                <ViewModuleIcon />
                </ToggleButton>
                <ToggleButton value="table" aria-label="table view">
                <ViewListIcon />
                </ToggleButton>
              </ToggleButtonGroup>
              
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      {viewMode === 'card' ? (
        <Grid container spacing={2}>
          {filteredOrders.map((order) => {
            const sellerItems = getSellerItems(order);
            const sellerRevenue = calculateSellerRevenue(order);
            
            return (
              <Grid item xs={12} sm={6} md={4} key={order.id}>
                <Card
                  sx={{
                    height: '100%',
                    backgroundColor: getStatusBgColor(order.status),
                    borderBottom: `4px solid ${getStatusBorderColor(order.status)}`,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: '3px',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                    },
                  }}
                >
                  <CardContent sx={{ 
                    flexGrow: 1, 
                    display: 'flex', 
                    flexDirection: 'column',
                    p: 1.5, // Reduced padding
                    '&:last-child': {
                      paddingBottom: 1.5
                    }
                  }}>
                    {/* Status Bar with 3-dot menu */}
                    <Box 
                      sx={{ 
                        backgroundColor: getStatusBarColor(order.status), 
                        p: 1, // Reduced padding
                        borderRadius: 1, 
                        mb: 1, // Reduced margin
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <Box sx={{ color: getStatusIconColor(order.status) }}>
                          {getStatusIcon(order.status)}
                        </Box>
                        <Typography 
                          variant="body2" 
                          fontWeight={600} 
                          sx={{ color: getStatusBorderColor(order.status) }}
                        >
                          {order.status}
                        </Typography>
                      </Box>
                      <IconButton
                        onClick={(e) => handleMenuClick(e, order)}
                        size="small"
                        sx={{
                          color: getStatusBorderColor(order.status),
                          p: 0.5,
                          '&:hover': {
                            backgroundColor: 'rgba(0, 0, 0, 0.04)',
                          },
                        }}
                      >
                        <MoreIcon fontSize="small" />
                      </IconButton>
                    </Box>

                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="body1" fontWeight={600}>Order Id: {order.id}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(order.orderDate).toLocaleDateString()}
                      </Typography>
                    </Box>

                    <Box mb={1}>
                      <Typography variant="caption" >Customer :</Typography>
                      <Typography variant="body2" fontWeight={500} color="text.secondary">
                        {order.customerName || 'N/A'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {order.customerEmail || 'N/A'}
                      </Typography>
                    </Box>

                    <Box mb={1} sx={{ flexGrow: 1 }}>
                      <Typography variant="caption" color="text.primary">Your Items ({sellerItems.length})</Typography>
                      {/* Reduced height for items section */}
                      <Box sx={{ minHeight: '36px' }} className="scrollbar mt-1">
                        {sellerItems.slice(0, 1).map((item, index) => (
                          <Box key={index} display="flex" alignItems="center" gap={0.5} mb={0.5}>
                            <Avatar 
                              src={item.productImage} 
                              sx={{ width: 20, height: 20 }} // Smaller avatar
                              variant="square"
                            />
                            <Typography variant="caption" sx={{ flex: 1 }}>
                              {item.productName} x{item.quantity}
                            </Typography>
                            <Typography variant="caption" fontWeight={500}>
                              ₹{item.price}
                            </Typography>
                          </Box>
                        ))}
                        {sellerItems.length > 1 && (
                          <Typography variant="caption" color="text.secondary">
                            +{sellerItems.length - 1} more items
                          </Typography>
                        )}
                      </Box>
                    </Box>
                    
                    <Divider sx={{ my: 0.5 }} />

                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="body2" fontWeight={600} color="black">
                        Revenue:           
                      </Typography>
                      <Typography variant="body2" fontWeight={600} color="black">
                        ₹{sellerRevenue}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: '8px', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)' }}>
          <Table sx={{ minWidth: 650 }} aria-label="orders table">
            <TableHead>
              <TableRow sx={{ backgroundColor: 'rgba(0, 0, 0, 0.04)' }}>
                <TableCell sx={{ fontWeight: 600 }}>Order ID</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Customer</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Items</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Revenue</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOrders.map((order) => {
                const sellerItems = getSellerItems(order);
                const sellerRevenue = calculateSellerRevenue(order);
                
                return (
                  <TableRow 
                    key={order.id}
                    sx={{ 
                      '&:last-child td, &:last-child th': { border: 0 },
                      borderBottom: `2px solid rgba(197, 197, 197, 0.67)`,
                      '&:hover': {
                        backgroundColor: 'rgba(0, 0, 0, 0.02)',
                      }
                    }}
                  >
                    <TableCell component="th" scope="row">
                      <Typography variant="body2" fontWeight={600}>#{order.id}</Typography>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Chip 
                          label={order.status} 
                          color={getStatusColor(order.status)} 
                          size="small" 
                          sx={{ fontWeight: 600 }}
                        />
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {new Date(order.orderDate).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={500}>
                        {order.customerName || 'N/A'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {order.customerEmail || 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {sellerItems.length} item{sellerItems.length !== 1 ? 's' : ''}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        ₹{sellerRevenue}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <IconButton
                        onClick={(e) => handleMenuClick(e, order)}
                        size="small"
                        sx={{
                          color: 'rgba(0, 0, 0, 1)',
                          '&:hover': {
                            backgroundColor: 'rgba(0, 0, 0, 0.04)',
                          },
                        }}
                      >
                        <MoreIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {filteredOrders.length === 0 && (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: '16px' }}>
          <Typography variant="body2" color="text.secondary">
            No orders found.
          </Typography>
        </Paper>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={`Order Details `}
        maxWidth="md"
        actions={
          <Box display="flex" gap={1} flexWrap="wrap">
            {selectedOrder?.returnRequest && (
              <>
                <Button variant="outlined" color="error" startIcon={<RejectIcon />} onClick={() => rejectReturn(selectedOrder.returnRequest.id)}>Reject Return</Button>
                <Button variant="contained" color="success" startIcon={<ApproveIcon />} onClick={() => approveReturn(selectedOrder.returnRequest.id)}>Approve Return</Button>
                {selectedOrder.returnRequest.status === 'APPROVED' && (
                  <>
                    <Button variant="outlined" color="info" startIcon={<ProcessIcon />} onClick={() => processReturn(selectedOrder.returnRequest.id, 'GOOD')}>Process (Good)</Button>
                    <Button variant="outlined" color="warning" startIcon={<ProcessIcon />} onClick={() => processReturn(selectedOrder.returnRequest.id, 'DAMAGED')}>Process (Damaged)</Button>
                  </>
                )}
              </>
            )}
            <Button variant="outlined" onClick={closeModal}>Close</Button>
          </Box>
        }
      >
        {selectedOrder && (
          <Box>
            {/* Top summary strip */}
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
              <Box>
                
                <Typography variant="h6" fontWeight={700}>Id :{selectedOrder.id}</Typography>
              </Box>
              <Box display="flex" alignItems="center" gap={1}>
                <Chip label={selectedOrder.status} color={getStatusColor(selectedOrder.status)} size="small" />
                <Chip label={new Date(selectedOrder.orderDate).toLocaleString()} size="small" variant="outlined" />
                {selectedOrder.appliedCouponCode && (
                  <Chip label={`Coupon: ${selectedOrder.appliedCouponCode}`} size="small" variant="outlined" />
                )}
              </Box>
            </Box>

            {/* Status Timeline - No border, blended with background */}
            <Box sx={{ p: 2, mb: 3, backgroundColor: 'rgba(0, 0, 0, 0.02)', borderRadius: 1 }}>
              <Stepper 
                activeStep={getStatusStepIndex(selectedOrder.status)} 
                alternativeLabel
                sx={{ width: '100%' }}
              >
                <Step>
                  <StepLabel 
                    StepIconComponent={() => (
                      <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        backgroundColor: getStepColor('PENDING', selectedOrder.status) === 'warning' ? '#ffcc80' : 
                                         getStepColor('PENDING', selectedOrder.status) === 'error' ? '#ef9a9a' : '#e0e0e0',
                        color: getStepColor('PENDING', selectedOrder.status) === 'warning' ? '#795548' : 
                               getStepColor('PENDING', selectedOrder.status) === 'error' ? '#c62828' : '#9e9e9e'
                      }}>
                        <PendingIcon fontSize="small" />
                      </Box>
                    )}
                  >
                  </StepLabel>
                </Step>
                <Step>
                  <StepLabel 
                    StepIconComponent={() => (
                      <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        backgroundColor: getStepColor('CONFIRMED', selectedOrder.status) === 'success' ? '#81c784' : 
                                         getStepColor('CONFIRMED', selectedOrder.status) === 'error' ? '#ef9a9a' : '#e0e0e0',
                        color: getStepColor('CONFIRMED', selectedOrder.status) === 'success' ? '#2e7d32' : 
                               getStepColor('CONFIRMED', selectedOrder.status) === 'error' ? '#c62828' : '#9e9e9e'
                      }}>
                        <ConfirmedIcon fontSize="small" />
                      </Box>
                    )}
                  >
                  </StepLabel>
                </Step>
                <Step>
                  <StepLabel 
                    StepIconComponent={() => (
                      <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        backgroundColor: getStepColor('SHIPPED', selectedOrder.status) === 'info' ? '#64b5f6' : 
                                         getStepColor('SHIPPED', selectedOrder.status) === 'error' ? '#ef9a9a' : '#e0e0e0',
                        color: getStepColor('SHIPPED', selectedOrder.status) === 'info' ? '#1565c0' : 
                               getStepColor('SHIPPED', selectedOrder.status) === 'error' ? '#c62828' : '#9e9e9e'
                      }}>
                        <ShippedIcon fontSize="small" />
                      </Box>
                    )}
                  >
                  </StepLabel>
                </Step>
                <Step>
                  <StepLabel 
                    StepIconComponent={() => (
                      <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        backgroundColor: getStepColor('DELIVERED', selectedOrder.status) === 'success' ? '#81c784' : 
                                         getStepColor('DELIVERED', selectedOrder.status) === 'error' ? '#ef9a9a' : '#e0e0e0',
                        color: getStepColor('DELIVERED', selectedOrder.status) === 'success' ? '#2e7d32' : 
                               getStepColor('DELIVERED', selectedOrder.status) === 'error' ? '#c62828' : '#9e9e9e'
                      }}>
                        <DeliveredIcon fontSize="small" />
                      </Box>
                    )}
                  >
                  </StepLabel>
                </Step>
              </Stepper>
              
              {selectedOrder.status === 'CANCELLED' && (
                <Box sx={{ mt: 2, textAlign: 'center' }}>
                  <Chip 
                    label="CANCELLED" 
                    color="error" 
                    size="small" 
                    sx={{ fontWeight: 600 }}
                  />
                </Box>
              )}
            </Box>

            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} md={6}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>Customer</Typography>
                  <Typography variant="body1" fontWeight={600}>{selectedOrder.customerName || 'N/A'}</Typography>
                  <Typography variant="body2" color="text.secondary">{selectedOrder.customerEmail || 'N/A'}</Typography>
                  <Typography variant="body2" color="text.secondary">{selectedOrder.customerPhone || 'N/A'}</Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} md={6}>
                <Paper variant="outlined" sx={{ p: 2, minHeight: 125 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>Shipping</Typography>
                  <Typography variant="body2">{selectedOrder.shippingAddress || 'N/A'}</Typography>
                </Paper>
              </Grid>
            </Grid>

            <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>Your Items</Typography>
              {getSellerItems(selectedOrder).map((item, index) => (
                <Box key={index} display="flex" alignItems="center" gap={2} py={1} borderBottom={index < getSellerItems(selectedOrder).length - 1 ? '1px solid #eee' : 'none'}>
                  <Avatar src={item.productImage} variant="square" sx={{ width: 48, height: 48 }} />
                  <Box flex={1}>
                    <Typography variant="body1" fontWeight={600}>{item.productName}</Typography>
                    <Typography variant="caption" color="text.secondary">Your Product</Typography>
                  </Box>
                  <Box textAlign="right">
                    <Typography variant="body2" color="text.secondary">₹{item.price} × {item.quantity}</Typography>
                    <Typography variant="subtitle1" fontWeight={700}>₹{item.price * item.quantity}</Typography>
                  </Box>
                </Box>
              ))}
            </Paper>

            {/* Seller Revenue Summary */}
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="body2" color="text.secondary">Your Revenue</Typography>
                <Typography variant="body2" fontWeight={600}>
                  ₹{calculateSellerRevenue(selectedOrder)}
                </Typography>
              </Box>
              <Divider sx={{ my: 1 }} />
              <Box display="flex" justifyContent="space-between">
                <Typography variant="subtitle1" fontWeight={700}>Total Revenue</Typography>
                <Typography variant="h6" color="primary">₹{calculateSellerRevenue(selectedOrder)}</Typography>
              </Box>
            </Paper>
          </Box>
        )}
      </Modal>

      {/* Messaging Button */}
      <MessagingButton />

      {/* Messaging Dialog */}
      <Dialog 
        open={messagingOpen} 
        onClose={() => setMessagingOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            height: '90vh',
            maxHeight: '90vh',
            margin: 2,
          }
        }}
      >
        <DialogTitle sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          pb: 1
        }}>
          <Typography variant="h6">Message Buyer</Typography>
          <IconButton onClick={() => setMessagingOpen(false)} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ height: 'calc(100% - 64px)', overflow: 'hidden', p: 0 }}>
          <MessagingPage />
        </DialogContent>
      </Dialog>

      

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        {menuOrder && (
          <>
            <MuiMenuItem onClick={() => {
              openOrderDetails(menuOrder);
              handleMenuClose();
            }}>
              <ViewIcon sx={{ mr: 1 }} />
              View Details
            </MuiMenuItem>
            <MuiMenuItem onClick={() => handleMessageBuyer(menuOrder)}>
              <MessageIcon sx={{ mr: 1}} />
              Message Buyer
            </MuiMenuItem>
            {menuOrder.status === 'CONFIRMED' && (
              <MuiMenuItem onClick={() => {
                updateOrderStatus(menuOrder.id, 'SHIPPED');
                handleMenuClose();
              }}>
                <ShippedIcon sx={{ mr: 1 }} />
                Mark as Shipped
              </MuiMenuItem>
            )}
            {menuOrder.status === 'SHIPPED' && (
              <MuiMenuItem onClick={() => {
                updateOrderStatus(menuOrder.id, 'DELIVERED');
                handleMenuClose();
              }}>
                <DeliveredIcon sx={{ mr: 1 }} />
                Mark as Delivered
              </MuiMenuItem>
            )}
            {!['DELIVERED', 'CANCELLED'].includes(menuOrder.status) && (
              <MuiMenuItem onClick={() => {
                updateOrderStatus(menuOrder.id, 'CANCELLED');
                handleMenuClose();
              }}>
                <CancelIcon sx={{ mr: 1 }} />
                Cancel Order
              </MuiMenuItem>
            )}
            {menuOrder.returnRequest && (
              <>
                <MuiMenuItem onClick={() => { approveReturn(menuOrder.returnRequest.id); handleMenuClose(); }}>
                  <ApproveIcon sx={{ mr: 1 }} />
                  Approve Return
                </MuiMenuItem>
                <MuiMenuItem onClick={() => { rejectReturn(menuOrder.returnRequest.id); handleMenuClose(); }}>
                  <RejectIcon sx={{ mr: 1 }} />
                  Reject Return
                </MuiMenuItem>
                {menuOrder.returnRequest.status === 'APPROVED' && (
                  <>
                    <MuiMenuItem onClick={() => { processReturn(menuOrder.returnRequest.id, 'GOOD'); handleMenuClose(); }}>
                      <ProcessIcon sx={{ mr: 1 }} />
                      Process Return (Good Condition)
                    </MuiMenuItem>
                    <MuiMenuItem onClick={() => { processReturn(menuOrder.returnRequest.id, 'DAMAGED'); handleMenuClose(); }}>
                      <ProcessIcon sx={{ mr: 1 }} />
                      Process Return (Damaged)
                    </MuiMenuItem>
                  </>
                )}
              </>
            )}
          </>
        )}
      </Menu>
    </Box>
  );
};

export default SellerOrdersPage;