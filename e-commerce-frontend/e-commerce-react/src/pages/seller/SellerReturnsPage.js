import React, { useEffect, useState } from 'react';
import { Box, Typography, Button, Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, FormControl, InputLabel, Select, MenuItem, Divider } from '@mui/material';
import { Check as ApproveIcon, Close as RejectIcon, AssignmentReturn as ProcessIcon, Visibility as ViewIcon, AssignmentReturn as AssignmentReturnIcon, Check as CheckIcon, Close as CloseIcon } from '@mui/icons-material';
import { authAPI, returnAPI } from '../../services/api';
import { showSnackbar } from '../../store/slices/uiSlice';
import { useDispatch } from 'react-redux';
import DashboardTable from '../../components/ui/DashboardTable';

const SellerReturnsPage = () => {
  const dispatch = useDispatch();
  const [returns, setReturns] = useState([]);
  const [sellerId, setSellerId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [processDialogOpen, setProcessDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [selectedCondition, setSelectedCondition] = useState('GOOD');

  const loadSellerIdentity = async () => {
    try {
      const res = await authAPI.getCurrentUser();
      const id = res.data?.id || res.data?.userId || null;
      setSellerId(id);
    } catch (e) {
      console.warn('Could not load current user:', e);
    }
  };

  const loadReturns = async () => {
    try {
      setLoading(true);
      if (!sellerId) return;
      
      const res = await returnAPI.getSellerReturns({
        page: 0,
        size: 10,
        sortBy: 'requestedAt',
        sortDir: 'desc'
      });
      
      // The API response should be properly unwrapped by the interceptor
      const data = res.data;
      let sellerReturns = [];
      
      if (data && data.content) {
        sellerReturns = data.content;
      } else if (Array.isArray(data)) {
        sellerReturns = data;
      }
      
      setReturns(sellerReturns);
    } catch (e) {
      console.error('Error loading returns:', e);
      dispatch(showSnackbar({ message: `Error loading returns: ${String(e)}`, severity: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSellerIdentity();
  }, []);

  useEffect(() => {
    if (sellerId) {
      loadReturns();
    }
  }, [sellerId]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'REQUESTED': return 'warning';
      case 'APPROVED': return 'info';
      case 'REJECTED': return 'error';
      case 'PROCESSED': return 'success';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'REQUESTED': return <AssignmentReturnIcon />;
      case 'APPROVED': return <CheckIcon />;
      case 'REJECTED': return <CloseIcon />;
      case 'PROCESSED': return <CheckIcon />;
      default: return <AssignmentReturnIcon />;
    }
  };

  const getStatusChip = (status) => {
    const color = getStatusColor(status);
    const icon = getStatusIcon(status);
    return (
      <Chip
        icon={icon}
        label={status}
        color={color}
        size="small"
        sx={{ fontWeight: 600 }}
      />
    );
  };

  const handleApproveReturn = async (returnId) => {
    try {
      await returnAPI.approveReturn(returnId);
      dispatch(showSnackbar({ message: 'Return approved successfully', severity: 'success' }));
      loadReturns();
    } catch (e) {
      dispatch(showSnackbar({ message: `Error approving return: ${String(e)}`, severity: 'error' }));
    }
  };

  const handleRejectReturn = async (returnId, reason) => {
    try {
      await returnAPI.rejectReturn(returnId, reason);
      dispatch(showSnackbar({ message: 'Return rejected successfully', severity: 'success' }));
      setRejectDialogOpen(false);
      setRejectReason('');
      loadReturns();
    } catch (e) {
      dispatch(showSnackbar({ message: `Error rejecting return: ${String(e)}`, severity: 'error' }));
    }
  };

  const handleProcessReturn = async (returnId, condition) => {
    try {
      await returnAPI.processReturn(returnId, condition);
      dispatch(showSnackbar({ message: 'Return processed successfully', severity: 'success' }));
      setProcessDialogOpen(false);
      setSelectedCondition('GOOD');
      loadReturns();
    } catch (e) {
      dispatch(showSnackbar({ message: `Error processing return: ${String(e)}`, severity: 'error' }));
    }
  };

  const openModal = (returnRequest) => {
    setSelectedReturn(returnRequest);
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  return (
    <Box sx={{ py: 0, mt: 0, pt: 0, '& .ds-page-header': { mt: 0, pt: 0, marginTop: 0, paddingTop: 0 } }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4" component="h1">
          Return Requests
        </Typography>
        <Button 
          variant="outlined" 
          onClick={loadReturns}
          disabled={!sellerId}
        >
          Refresh Returns
        </Button>
      </Box>
      
      <DashboardTable
        columns={[
          {
            label: 'Return ID',
            field: 'id',
            type: 'number',
            align: 'left'
          },
          {
            label: 'Order ID',
            field: 'orderId',
            type: 'number',
            align: 'left'
          },
          {
            label: 'Product',
            field: 'order.orderItems.0.productName',
            align: 'left'
          },
          {
            label: 'Customer',
            field: 'order.customerName',
            align: 'left'
          },
          {
            label: 'Reason',
            field: 'reason',
            align: 'left'
          },
          {
            label: 'Status',
            field: 'status',
            type: 'status',
            align: 'center'
          },
          {
            label: 'Requested Date',
            field: 'requestedAt',
            type: 'date',
            align: 'center'
          },
          {
            label: 'Actions',
            field: 'actions',
            type: 'actions',
            align: 'center',
            onView: (row) => openModal(row),
            extraActions: (row) => {
              const actions = [];
              
              if (row.status === 'REQUESTED') {
                actions.push(
                  {
                    label: 'Approve',
                    icon: <ApproveIcon />,
                    color: '#4caf50',
                    hoverBg: '#e8f5e8',
                    onClick: () => handleApproveReturn(row.id)
                  },
                  {
                    label: 'Reject',
                    icon: <RejectIcon />,
                    color: '#f44336',
                    hoverBg: '#ffebee',
                    onClick: () => {
                      setSelectedReturn(row);
                      setRejectDialogOpen(true);
                    }
                  }
                );
              }
              
              if (row.status === 'APPROVED') {
                actions.push({
                  label: 'Process',
                  icon: <ProcessIcon />,
                  color: '#2196f3',
                  hoverBg: '#e3f2fd',
                  onClick: () => {
                    setSelectedReturn(row);
                    setProcessDialogOpen(true);
                  }
                });
              }
              
              return actions;
            }
          }
        ]}
        data={returns}
        loading={loading}
      />

      {/* Return Details Modal */}
      <Dialog open={modalOpen} onClose={closeModal} maxWidth="md" fullWidth>
        <DialogTitle>Return Request Details</DialogTitle>
        <DialogContent>
          {selectedReturn && (
            <Box>
              <Typography variant="h6" gutterBottom>
                Return #{selectedReturn.id}
              </Typography>
              
              <Divider sx={{ my: 2 }} />
              
              <Box display="flex" flexDirection="column" gap={2}>
                <Box display="flex" gap={4}>
                  <Box flex={1}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Order ID
                    </Typography>
                    <Typography variant="body1">
                      #{selectedReturn.order?.id}
                    </Typography>
                  </Box>
                  
                  <Box flex={1}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Status
                    </Typography>
                    <Chip
                      icon={getStatusIcon(selectedReturn.status)}
                      label={selectedReturn.status}
                      color={getStatusColor(selectedReturn.status)}
                      size="small"
                    />
                  </Box>
                </Box>
                
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    Product
                  </Typography>
                  <Typography variant="body1">
                    {selectedReturn.order?.orderItems?.[0]?.productName || 'Unknown Product'}
                  </Typography>
                </Box>
                
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    Reason
                  </Typography>
                  <Typography variant="body1">
                    {selectedReturn.reason}
                  </Typography>
                </Box>
                
                <Box display="flex" gap={4}>
                  <Box flex={1}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Requested Date
                    </Typography>
                    <Typography variant="body1">
                      {new Date(selectedReturn.requestedAt).toLocaleString()}
                    </Typography>
                  </Box>
                  
                  {selectedReturn.conditionAfterInspection && (
                    <Box flex={1}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Item Condition
                      </Typography>
                      <Typography variant="body1">
                        {selectedReturn.conditionAfterInspection}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeModal}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onClose={() => setRejectDialogOpen(false)}>
        <DialogTitle>Reject Return Request</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Rejection Reason"
            multiline
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectDialogOpen(false)}>Cancel</Button>
          <Button
            color="error"
            onClick={() => handleRejectReturn(selectedReturn?.id, rejectReason)}
            disabled={!rejectReason.trim()}
          >
            Reject
          </Button>
        </DialogActions>
      </Dialog>

      {/* Process Dialog */}
      <Dialog open={processDialogOpen} onClose={() => setProcessDialogOpen(false)}>
        <DialogTitle>Process Return</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Item Condition After Inspection</InputLabel>
            <Select
              value={selectedCondition}
              onChange={(e) => setSelectedCondition(e.target.value)}
            >
              <MenuItem value="GOOD">Good</MenuItem>
              <MenuItem value="DAMAGED">Damaged</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProcessDialogOpen(false)}>Cancel</Button>
          <Button
            color="primary"
            onClick={() => handleProcessReturn(selectedReturn?.id, selectedCondition)}
          >
            Process
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SellerReturnsPage;