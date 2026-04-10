import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  Grid,
  Card,
  CardContent,
  Avatar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
  InputAdornment,
  Menu
} from '@mui/material';
import {
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  ViewList as ViewListIcon,
  ViewModule as ViewModuleIcon,
  Business as BusinessIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  CalendarToday as DateIcon,
  MoreVert as MoreVertIcon
} from '@mui/icons-material';
import { userAPI } from '../../services/api';
import { showSnackbar } from '../../store/slices/uiSlice';
import { useDispatch } from 'react-redux';
import DashboardTable from '../../components/ui/DashboardTable';

const PendingSellersPage = () => {
  const dispatch = useDispatch();
  const [pendingSellers, setPendingSellers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedSeller, setSelectedSeller] = useState(null);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'card'
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);
  const [selectedSellerForMenu, setSelectedSellerForMenu] = useState(null);

  const loadPendingSellers = async () => {
    try {
      setLoading(true);
      const response = await userAPI.getPendingSellers();
      setPendingSellers(response.data || []);
    } catch (error) {
      dispatch(showSnackbar({ message: 'Failed to load pending sellers', severity: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPendingSellers();
  }, []);

  const handleApproveSeller = (seller) => {
    setSelectedSeller(seller);
    setApproveDialogOpen(true);
  };

  const handleRejectSeller = (seller) => {
    setSelectedSeller(seller);
    setRejectDialogOpen(true);
  };

  const confirmApprove = async () => {
    try {
      await userAPI.approveSeller({ userId: selectedSeller.id, approved: true });
      dispatch(showSnackbar({ message: 'Seller approved successfully', severity: 'success' }));
      setApproveDialogOpen(false);
      loadPendingSellers();
    } catch (error) {
      dispatch(showSnackbar({ message: 'Failed to approve seller', severity: 'error' }));
    }
  };

  const confirmReject = async () => {
    try {
      // Send rejection reason to backend for custom email
      await userAPI.rejectSeller({ 
        userId: selectedSeller.id, 
        approved: false, 
        rejectionReason: rejectionReason.trim() || null 
      });
      dispatch(showSnackbar({ 
        message: `Seller rejected successfully${rejectionReason ? '. Custom reason sent to seller.' : ''}`, 
        severity: 'success' 
      }));
      setRejectDialogOpen(false);
      setRejectionReason('');
      loadPendingSellers();
    } catch (error) {
      dispatch(showSnackbar({ message: 'Failed to reject seller', severity: 'error' }));
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // Search is handled by filteredPendingSellers
  };

  const handleViewModeChange = (event, newViewMode) => {
    if (newViewMode !== null) {
      setViewMode(newViewMode);
    }
  };

  const handleMenuClick = (event, seller) => {
    event.stopPropagation();
    setMenuAnchorEl(event.currentTarget);
    setSelectedSellerForMenu(seller);
  };

  const handleMenuClose = () => {
    setMenuAnchorEl(null);
    setSelectedSellerForMenu(null);
  };

  const handleMenuApprove = () => {
    if (selectedSellerForMenu) {
      handleApproveSeller(selectedSellerForMenu);
    }
    handleMenuClose();
  };

  const handleMenuReject = () => {
    if (selectedSellerForMenu) {
      handleRejectSeller(selectedSellerForMenu);
    }
    handleMenuClose();
  };

  // Filter sellers based on search and status
  const filteredPendingSellers = pendingSellers.filter(seller => {
    const matchesSearch = seller.name?.toLowerCase().includes(search.toLowerCase()) ||
                         seller.email?.toLowerCase().includes(search.toLowerCase()) ||
                         seller.businessName?.toLowerCase().includes(search.toLowerCase()) ||
                         seller.phone?.includes(search);
    // Backend model uses boolean sellerApproved; the endpoint returns only pending (sellerApproved=false)
    // Support simple filter: ALL or PENDING for current dataset
    const isPending = seller.sellerApproved === false;
    const matchesStatus = statusFilter === 'ALL' || (statusFilter === 'PENDING' && isPending);

    return matchesSearch && matchesStatus;
  });

  const columns = [
    {
      label: 'Seller',
      field: 'name',
      type: 'avatar',
    },
    {
      label: 'Contact',
      field: 'email',
      type: 'contact',
    },
    {
      label: 'Business Name',
      field: 'businessName',
      type: 'text',
    },
    {
      label: 'Phone',
      field: 'phone',
      type: 'text',
    },
    {
      label: 'Applied Date',
      field: 'createdAt',
      type: 'date',
    },
    {
      label: 'Status',
      field: 'status',
      type: 'status',
      render: () => <Chip label="Pending" color="warning" size="small" />
    },
    {
      label: 'Actions',
      field: 'actions',
      type: 'actions',
      align: 'right',
      extraActions: (row) => [
        {
          label: 'Approve',
          icon: <ApproveIcon sx={{ fontSize: 18 }} />,
          color: '#4caf50',
          hoverBg: '#e8f5e8',
          onClick: () => handleApproveSeller(row)
        },
        {
          label: 'Reject',
          icon: <RejectIcon sx={{ fontSize: 18 }} />,
          color: '#f44336',
          hoverBg: '#ffebee',
          onClick: () => handleRejectSeller(row)
        }
      ]
    },
  ];

  return (
    <Box sx={{ py: 0, mt: 0, pt: 0, '& .ds-page-header': { mt: 0, pt: 0, marginTop: 0, paddingTop: 0 } }}>
      <div className="ds-page-header">
        <div className="ds-flex-between">
          <div>
            <Typography className="ds-page-title">Admin • Pending Sellers</Typography>
            <Typography className="ds-page-subtitle">
              Review and approve seller applications
            </Typography>
          </div>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton onClick={loadPendingSellers} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Box>
        </div>
      </div>

      {/* Search and Filter Controls */}
      <Grid container spacing={1} alignItems="center" mb={2} sx={{ width: '100%' }}>
        <Grid item xs={12} md={7}>
          <Box component="form" onSubmit={handleSearch}>
            <TextField 
              fullWidth 
              placeholder="Search sellers by name, email, business name, or phone" 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
              variant="outlined"
              sx={{
                borderRadius: '3px',
                '& .MuiOutlinedInput-root': {
                  borderRadius: '3px',
                  height: 45,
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
        <Grid item xs={12} md={5}>
          <Grid container spacing={1}>
            <Grid item xs={8}>
              <FormControl fullWidth>
                <InputLabel>Status Filter</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status Filter"
                  onChange={(e) => setStatusFilter(e.target.value)}
                  sx={{
                    borderRadius: '3px',
                    height: 45,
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
                  <MenuItem value="ALL">All (current list)</MenuItem>
                  <MenuItem value="PENDING">Pending</MenuItem>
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
                <ToggleButton value="table" aria-label="table view">
                  <ViewListIcon />
                </ToggleButton>
                <ToggleButton value="card" aria-label="card view">
                  <ViewModuleIcon />
                </ToggleButton>
              </ToggleButtonGroup>
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      {/* Content based on view mode */}
      {viewMode === 'table' ? (
        <DashboardTable
          columns={columns}
          data={filteredPendingSellers}
          loading={loading}
        />
      ) : (
        <Grid container spacing={2}>
          {filteredPendingSellers.map((seller) => (
            <Grid item xs={12} sm={6} md={4} key={seller.id}>
              <Card
                sx={{
                  height: '100%',
                  background: 'var(--background-color)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '3px',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'var(--transition-normal)',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: 'var(--shadow-md)',
                  }
                }}
              >
                <CardContent sx={{ p: 3, position: 'relative' }}>
                  {/* Vertical Ellipsis Menu Button - Top Right */}
                  <IconButton
                    onClick={(e) => handleMenuClick(e, seller)}
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      color: '#666',
                      padding: '8px',
                      '&:hover': {
                        backgroundColor: '#f5f5f5',
                      },
                    }}
                  >
                    <MoreVertIcon />
                  </IconButton>

                  <Box display="flex" alignItems="center" gap={2} mb={2}>
                    <Avatar
                      sx={{
                        width: 48,
                        height: 48,
                        backgroundColor: 'var(--primary-color)',
                        color: 'white',
                        fontWeight: 700
                      }}
                    >
                      {seller.name?.charAt(0)?.toUpperCase() || 'S'}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                        {seller.name || 'No Name'}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                        {seller.businessName || 'No Business Name'}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Box display="flex" alignItems="center" gap={1} mb={1}>
                      <EmailIcon sx={{ fontSize: 16, color: 'var(--text-secondary)' }} />
                      <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                        {seller.email || 'No Email'}
                      </Typography>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1} mb={1}>
                      <PhoneIcon sx={{ fontSize: 16, color: 'var(--text-secondary)' }} />
                      <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                        {seller.phone || 'No Phone'}
                      </Typography>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      <DateIcon sx={{ fontSize: 16, color: 'var(--text-secondary)' }} />
                      <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                        Applied: {seller.createdAt ? new Date(seller.createdAt).toLocaleDateString() : 'Unknown'}
                      </Typography>
                    </Box>
                  </Box>

                  <Box display="flex" justifyContent="flex-start" alignItems="center">
                    <Chip 
                      label="Pending" 
                      color="warning" 
                      size="small"
                      sx={{ fontWeight: 600 }}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Actions Menu */}
      <Menu
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl)}
        onClose={handleMenuClose}
        onClick={(e) => e.stopPropagation()}
        PaperProps={{
          sx: {
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
            borderRadius: '8px',
            minWidth: 160,
          },
        }}
      >
        <MenuItem
          onClick={handleMenuApprove}
          sx={{
            color: '#4caf50',
            '&:hover': { backgroundColor: '#e8f5e8' },
          }}
        >
          <ApproveIcon sx={{ mr: 1, fontSize: 18 }} />
          Approve
        </MenuItem>
        <MenuItem
          onClick={handleMenuReject}
          sx={{
            color: '#f44336',
            '&:hover': { backgroundColor: '#ffebee' },
          }}
        >
          <RejectIcon sx={{ mr: 1, fontSize: 18 }} />
          Reject
        </MenuItem>
      </Menu>

      {/* Approve Confirmation Dialog */}
      <Dialog open={approveDialogOpen} onClose={() => setApproveDialogOpen(false)}>
        <DialogTitle>Approve Seller</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to approve this seller application? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setApproveDialogOpen(false)}>Cancel</Button>
          <Button onClick={confirmApprove} variant="contained" color="success">
            Approve
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reject Confirmation Dialog */}
      <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Reject Seller</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>
            Are you sure you want to reject this seller application? Please provide a reason that will be sent to the seller.
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Rejection Reason"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Please provide a clear reason for rejection that will be sent to the seller..."
            helperText="This reason will be included in the rejection email sent to the seller."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialogOpen(false)}>Cancel</Button>
          <Button onClick={confirmReject} variant="contained" color="error" disabled={!rejectionReason.trim()}>
            Reject
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PendingSellersPage;
