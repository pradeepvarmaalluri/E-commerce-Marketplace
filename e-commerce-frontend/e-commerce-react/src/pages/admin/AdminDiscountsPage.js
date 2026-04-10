import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, TextField, Button, Grid, Card, CardContent, IconButton, Chip, InputAdornment } from '@mui/material';
import { Refresh as RefreshIcon, Delete as DeleteIcon, Edit as EditIcon, Check as SaveIcon, FlashOn as ActivateIcon, FlashOff as DeactivateIcon, Close as CloseIcon, Insights as AnalyticsIcon, Search as SearchIcon } from '@mui/icons-material';
import DashboardTable from '../../components/ui/DashboardTable';
import Modal from '../../components/ui/Modal';
import { adminDiscountAPI, discountAPI } from '../../services/api';
import { useDispatch } from 'react-redux';
import { showSnackbar } from '../../store/slices/uiSlice';

const AdminDiscountsPage = () => {
  const dispatch = useDispatch();
  const [discountId, setDiscountId] = useState('');
  const [discounts, setDiscounts] = useState([]);
  const toLocalInput = (d) => new Date(d).toISOString().slice(0,16);
  const now = new Date();
  const week = new Date(Date.now() + 7*24*3600*1000);
  const [createForm, setCreateForm] = useState({ code: '', type: 'PERCENTAGE', value: 10, description: '', startDate: toLocalInput(now), endDate: toLocalInput(week) });
  const [couponForm, setCouponForm] = useState({ code: '', discountId: '', maxUsageTotal: 0, maxUsagePerUser: 0, isActive: true });
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ code: '', type: 'PERCENTAGE', value: 0, description: '', startDate: toLocalInput(now), endDate: toLocalInput(week) });
  const [couponPreview, setCouponPreview] = useState({ code: '', amount: 0, result: null, loading: false });
  const [discountModalOpen, setDiscountModalOpen] = useState(false);
  const [couponModalOpen, setCouponModalOpen] = useState(false);

  const activate = async () => {
    if (!discountId) return;
    try {
      await adminDiscountAPI.activate(discountId);
      dispatch(showSnackbar({ message: 'Discount activated', severity: 'success' }));
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const deactivate = async () => {
    if (!discountId) return;
    try {
      await adminDiscountAPI.deactivate(discountId);
      dispatch(showSnackbar({ message: 'Discount deactivated', severity: 'warning' }));
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const loadAnalytics = async () => {
    if (!discountId) return;
    try {
      setLoading(true);
      const res = await adminDiscountAPI.analytics(discountId, {});
      setAnalytics(res.data || null);
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
      setAnalytics(null);
    } finally {
      setLoading(false);
    }
  };

  const loadDiscounts = async () => {
    try {
      const res = await discountAPI.listDiscounts();
      setDiscounts(res.data || []);
    } catch (_) {}
  };

  const createDiscount = async () => {
    try {
      const payload = {
        ...createForm,
        startDate: new Date(createForm.startDate).toISOString(),
        endDate: new Date(createForm.endDate).toISOString(),
      };
      const res = await discountAPI.createDiscount(payload);
      dispatch(showSnackbar({ message: 'Discount created', severity: 'success' }));
      setDiscountId(String(res.data?.id || ''));
      loadDiscounts();
      setDiscountModalOpen(false);
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const createCoupon = async () => {
    try {
      const payload = {
        code: couponForm.code,
        discount: { id: Number(couponForm.discountId) },
        maxUsageTotal: Number(couponForm.maxUsageTotal) || 0,
        maxUsagePerUser: Number(couponForm.maxUsagePerUser) || 0,
        active: couponForm.isActive,
      };
      await discountAPI.createCoupon(payload);
      dispatch(showSnackbar({ message: 'Coupon created', severity: 'success' }));
      setCouponModalOpen(false);
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const startEdit = (d) => {
    setEditingId(d.id);
    const sd = d.startDate ? toLocalInput(d.startDate) : toLocalInput(now);
    const ed = d.endDate ? toLocalInput(d.endDate) : toLocalInput(week);
    setEditForm({ code: d.code || '', type: d.type || 'PERCENTAGE', value: Number(d.value || 0), description: d.description || '', startDate: sd, endDate: ed });
  };

  const saveEdit = async (id) => {
    try {
      const payload = {
        ...editForm,
        startDate: new Date(editForm.startDate).toISOString(),
        endDate: new Date(editForm.endDate).toISOString(),
      };
      await discountAPI.updateDiscount(id, payload);
      dispatch(showSnackbar({ message: 'Discount updated', severity: 'success' }));
      setEditingId(null);
      loadDiscounts();
      setDiscountModalOpen(false);
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const deleteDiscount = async (id) => {
    if (!window.confirm('Delete this discount?')) return;
    try {
      await discountAPI.deleteDiscount(id);
      dispatch(showSnackbar({ message: 'Discount deleted', severity: 'info' }));
      loadDiscounts();
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const toggleActivation = async (d) => {
    try {
      if (d.active) {
        await adminDiscountAPI.deactivate(d.id);
        dispatch(showSnackbar({ message: 'Discount deactivated', severity: 'warning' }));
      } else {
        await adminDiscountAPI.activate(d.id);
        dispatch(showSnackbar({ message: 'Discount activated', severity: 'success' }));
      }
      loadDiscounts();
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const previewCoupon = async () => {
    if (!couponPreview.code || !couponPreview.amount) return;
    try {
      setCouponPreview(prev => ({ ...prev, loading: true }));
      const res = await discountAPI.getCouponByCode(couponPreview.code);
      const coupon = res.data || {};
      const pct = Number(coupon.discount?.percentage || 0);
      const base = Number(couponPreview.amount);
      const discountValue = Math.round((pct / 100) * base);
      const total = Math.max(0, base - discountValue);
      setCouponPreview(prev => ({ ...prev, result: { pct, discountValue, total }, loading: false }));
    } catch (e) {
      setCouponPreview(prev => ({ ...prev, result: null, loading: false }));
      dispatch(showSnackbar({ message: 'Invalid coupon or failed to fetch', severity: 'error' }));
    }
  };

  useEffect(() => { loadDiscounts(); }, []);

  return (
    <Box sx={{ py: 0, mt: 0, pt: 0, '& .ds-page-header': { mt: 0, pt: 0, marginTop: 0, paddingTop: 0 } }}>
      <Box className="ds-page-header">
        <div className="ds-flex-between">
          <div>
            <Typography className="ds-page-title">Admin • Discounts</Typography>
            <Typography className="ds-page-subtitle">Activate/deactivate discounts and view performance</Typography>
          </div>
          <Box className="ds-flex-between ds-gap-sm">
            <IconButton onClick={loadDiscounts} disabled={loading}><RefreshIcon /></IconButton>
          </Box>
        </div>
      </Box>

      <Box 
        sx={{ 
          mb: 'var(--space-md)',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <Box component="form" onSubmit={(e) => { e.preventDefault(); loadDiscounts(); }} sx={{ display: 'flex', width: '100%', gap: 1 }}>
          <TextField 
            fullWidth 
            placeholder="Search discounts by code or description" 
            value={discountId}
            onChange={(e) => setDiscountId(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                height: '45px',
                borderRadius: '3px',
                '& fieldset': {
                  borderColor: 'rgba(0, 0, 0, 0.23)',
                  borderWidth: '1px',
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(0, 0, 0, 0.87)',
                  borderWidth: '1px',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#1976d2',
                  borderWidth: '1px',
                },
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
                '&:hover': {
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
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
          <Button 
            variant="contained"
            onClick={() => { setEditingId(null); setCreateForm({ code: '', type: 'PERCENTAGE', value: 10, description: '', startDate: toLocalInput(now), endDate: toLocalInput(week) }); setDiscountModalOpen(true); }}
            sx={{ 
              height: '45px',
              px: 3,
              borderRadius: '3px',
              textTransform: 'none',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              '&:hover': {
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              },
              whiteSpace: 'nowrap',
            }}
          >
            Create Discount
          </Button>
        </Box>
      </Box>

      
        <DashboardTable
          columns={[
            { label: 'Code', field: 'code' },
            { label: 'Type', field: 'type' },
            { label: 'Value', field: 'value', type: 'number' },
            { label: 'Status', field: 'active', type: 'status', onToggle: (row) => toggleActivation(row) },
            { label: 'Actions', field: 'actions', type: 'actions', align: 'right',
              onEdit: (row) => { setEditingId(row.id); setEditForm({ code: row.code || '', type: row.type || 'PERCENTAGE', value: Number(row.value || 0), description: row.description || '' }); setDiscountModalOpen(true); },
              onDelete: (row) => deleteDiscount(row.id),
              onView: (row) => loadAnalytics() && setDiscountId(String(row.id))
            },
          ]}
          data={discounts}
        />
      

      <Modal
        open={discountModalOpen}
        onClose={() => setDiscountModalOpen(false)}
        title={editingId ? 'Edit Discount' : 'Create Discount'}
        maxWidth="sm"
        actions={
          <>
            <Button variant="outlined" onClick={() => setDiscountModalOpen(false)}>Cancel</Button>
            {editingId ? (
              <Button onClick={() => saveEdit(editingId)} startIcon={<SaveIcon />}>Save</Button>
            ) : (
              <Button onClick={createDiscount}>Create</Button>
            )}
          </>
        }
      >
        <Box display="grid" gap={1.5}>
          <TextField size="small" label="Code" value={editingId ? editForm.code : createForm.code} onChange={(e) => editingId ? setEditForm({ ...editForm, code: e.target.value }) : setCreateForm({ ...createForm, code: e.target.value })} />
          <TextField size="small" select label="Type" value={editingId ? editForm.type : createForm.type} onChange={(e) => editingId ? setEditForm({ ...editForm, type: e.target.value }) : setCreateForm({ ...createForm, type: e.target.value })} SelectProps={{ native: true }}>
            <option value="PERCENTAGE">PERCENTAGE</option>
            <option value="FLAT">FLAT</option>
          </TextField>
          <TextField size="small" type="number" label="Value" value={editingId ? editForm.value : createForm.value} onChange={(e) => editingId ? setEditForm({ ...editForm, value: Number(e.target.value) }) : setCreateForm({ ...createForm, value: Number(e.target.value) })} />
          <TextField size="small" label="Description" value={editingId ? editForm.description : createForm.description} onChange={(e) => editingId ? setEditForm({ ...editForm, description: e.target.value }) : setCreateForm({ ...createForm, description: e.target.value })} />
          <TextField size="small" type="datetime-local" label="Start Date" InputLabelProps={{ shrink: true }} value={editingId ? editForm.startDate : createForm.startDate} onChange={(e) => editingId ? setEditForm({ ...editForm, startDate: e.target.value }) : setCreateForm({ ...createForm, startDate: e.target.value })} />
          <TextField size="small" type="datetime-local" label="End Date" InputLabelProps={{ shrink: true }} value={editingId ? editForm.endDate : createForm.endDate} onChange={(e) => editingId ? setEditForm({ ...editForm, endDate: e.target.value }) : setCreateForm({ ...createForm, endDate: e.target.value })} />
        </Box>
      </Modal>

      {/* Legacy coupon modal and status list removed in favor of table actions and separate Coupons page */}

      {analytics && (
        <Grid container spacing={2}>
          {Object.entries(analytics).map(([key, val]) => (
            <Grid key={key} item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography variant="body2" color="text.secondary">{key}</Typography>
                  <Typography variant="h6" fontWeight={700}>{String(val)}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default AdminDiscountsPage;