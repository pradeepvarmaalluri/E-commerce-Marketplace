import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, Button, IconButton, Chip, TextField, InputAdornment } from '@mui/material';
import { Refresh as RefreshIcon, Edit as EditIcon, Delete as DeleteIcon, Search as SearchIcon } from '@mui/icons-material';
import DashboardTable from '../../components/ui/DashboardTable';
import Modal from '../../components/ui/Modal';
import { discountAPI, adminCouponAPI } from '../../services/api';
import { useDispatch } from 'react-redux';
import { showSnackbar } from '../../store/slices/uiSlice';

const AdminCouponsPage = () => {
  const dispatch = useDispatch();
  const [coupons, setCoupons] = useState([]);
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ code: '', discountId: '', maxUsageTotal: 0, maxUsagePerUser: 0, isActive: true });
  const [search, setSearch] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [couponsRes, discountsRes] = await Promise.all([
        discountAPI.listCoupons(),
        discountAPI.listDiscounts(),
      ]);
      setCoupons(couponsRes.data || []);
      setDiscounts(discountsRes.data || []);
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ code: '', discountId: '', maxUsageTotal: 0, maxUsagePerUser: 0, isActive: true });
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      code: row.code || '',
      discountId: String(row.discount?.id || ''),
      maxUsageTotal: row.maxUsageTotal || 0,
      maxUsagePerUser: row.maxUsagePerUser || 0,
      isActive: row.isActive !== false,
    });
    setModalOpen(true);
  };

  const save = async () => {
    try {
      const payload = {
        code: form.code,
        discount: { id: Number(form.discountId) },
        maxUsageTotal: Number(form.maxUsageTotal) || 0,
        maxUsagePerUser: Number(form.maxUsagePerUser) || 0,
        isActive: form.isActive,
      };
      
      if (editing) {
        await discountAPI.updateCoupon(editing.id, payload);
      } else {
        await discountAPI.createCoupon(payload);
      }
      
      dispatch(showSnackbar({ message: editing ? 'Coupon updated' : 'Coupon created', severity: 'success' }));
      setModalOpen(false);
      loadData();
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const remove = async (row) => {
    if (!window.confirm('Delete this coupon?')) return;
    try {
      await discountAPI.deleteCoupon(row.id);
      dispatch(showSnackbar({ message: 'Coupon deleted', severity: 'info' }));
      loadData();
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const toggleActivation = async (row) => {
    try {
      const isActive = row.isActive || row.active;
      if (isActive) {
        await adminCouponAPI.deactivate(row.id);
        dispatch(showSnackbar({ message: 'Coupon deactivated', severity: 'warning' }));
      } else {
        await adminCouponAPI.activate(row.id);
        dispatch(showSnackbar({ message: 'Coupon activated', severity: 'success' }));
      }
      loadData();
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const filteredCoupons = coupons.filter((c) => {
    const q = search.toLowerCase();
    return (
      (c.code || '').toLowerCase().includes(q) ||
      (c.discount?.code || '').toLowerCase().includes(q)
    );
  });

  return (
    <Box sx={{ py: 0, mt: 0, pt: 0, '& .ds-page-header': { mt: 0, pt: 0, marginTop: 0, paddingTop: 0 } }}>
      <Box className="ds-page-header">
        <div className="ds-flex-between">
          <div>
            <Typography className="ds-page-title">Admin • Coupons</Typography>
            <Typography className="ds-page-subtitle">Manage coupons and usage rules</Typography>
          </div>
          <Box className="ds-flex-between ds-gap-sm">
            <IconButton onClick={loadData} disabled={loading}><RefreshIcon /></IconButton>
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
        <Box component="form" onSubmit={(e) => { e.preventDefault(); loadData(); }} sx={{ display: 'flex', width: '100%', gap: 1 }}>
          <TextField 
            fullWidth 
            placeholder="Search by coupon code or discount code"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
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
            onClick={openCreate}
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
            Create Coupon
          </Button>
        </Box>
      </Box>

      
        <DashboardTable
          columns={[
            { label: 'Code', field: 'code' },
            { label: 'Discount', field: 'discount.code' },
            { label: 'Discount Value', field: 'discount.value', type: 'discount-value' },
            { label: 'Type', field: 'discount.type', type: 'discount-type' },
            { label: 'Max Total', field: 'maxUsageTotal', type: 'number' },
            { label: 'Max/User', field: 'maxUsagePerUser', type: 'number' },
            { label: 'Used', field: 'usageCount', type: 'number' },
            { label: 'Status', field: 'active', type: 'status', onToggle: (row) => toggleActivation(row) },
            { label: 'Actions', field: 'actions', type: 'actions', align: 'right',
              onEdit: (row) => openEdit(row),
              onDelete: (row) => remove(row),
            },
          ]}
          data={filteredCoupons}
          loading={loading}
        />
      

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Coupon' : 'Create Coupon'}
        maxWidth="sm"
        actions={
          <>
            <Button variant="outlined" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={save}>{editing ? 'Save' : 'Create'}</Button>
          </>
        }
      >
        <Box display="grid" gap={1.5}>
          <TextField size="small" label="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          <TextField size="small" select label="Discount" value={form.discountId} onChange={(e) => setForm({ ...form, discountId: e.target.value })} SelectProps={{ native: true }}>
            <option value="">Select discount</option>
            {discounts.map((d) => (
              <option key={d.id} value={d.id}>{d.name || d.code || `#${d.id}`}</option>
            ))}
          </TextField>
          <Box display="grid" gridTemplateColumns="1fr 1fr" gap={1.5}>
            <TextField size="small" type="number" label="Max usage total" value={form.maxUsageTotal} onChange={(e) => setForm({ ...form, maxUsageTotal: e.target.value })} />
            <TextField size="small" type="number" label="Max per user" value={form.maxUsagePerUser} onChange={(e) => setForm({ ...form, maxUsagePerUser: e.target.value })} />
          </Box>
        </Box>
      </Modal>
    </Box>
  );
};

export default AdminCouponsPage;