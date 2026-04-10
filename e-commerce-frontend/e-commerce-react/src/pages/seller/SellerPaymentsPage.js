import React, { useEffect, useState } from 'react';
import { Box, Grid, Paper, Typography, Card, CardContent, Button } from '@mui/material';
import { FileDownload as ExportIcon } from '@mui/icons-material';
import { paymentAPI, authAPI } from '../../services/api';
import { useDispatch } from 'react-redux';
import { showSnackbar } from '../../store/slices/uiSlice';
import ExportModal from '../../components/modals/ExportModal';

const StatCard = ({ title, value }) => (
  <Card>
    <CardContent>
      <Typography variant="body2" color="text.secondary">{title}</Typography>
      <Typography variant="h5" fontWeight={700}>{value}</Typography>
    </CardContent>
  </Card>
);

const SellerPaymentsPage = () => {
  const dispatch = useDispatch();
  const [sellerId, setSellerId] = useState(null);
  const [stats, setStats] = useState({
    totalPayments: 0,
    totalRevenue: 0,
    averagePayment: 0,
    refundsCount: 0,
    refundsAmount: 0,
    lastPaymentAt: null,
  });
  const [loading, setLoading] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      if (!sellerId) return;
      const res = await paymentAPI.getPaymentStatsForSeller(sellerId);
      const s = res.data || {};
      setStats({
        totalPayments: s.totalPayments || 0,
        totalRevenue: Number(s.totalRevenue || 0),
        averagePayment: Number(s.averagePayment || 0),
        refundsCount: s.refundsCount || 0,
        refundsAmount: Number(s.refundsAmount || 0),
        lastPaymentAt: s.lastPaymentAt || null,
      });
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const me = await authAPI.getCurrentUser();
        const id = me.data?.id || me.data?.userId || null;
        setSellerId(id);
      } catch (_) {}
    })();
  }, []);

  useEffect(() => { if (sellerId) load(); }, [sellerId]);

  return (
    <Box sx={{ py: 0, mt: 0, pt: 0, '& .ds-page-header': { mt: 0, pt: 0, marginTop: 0, paddingTop: 0 } }}>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
        <Typography variant="h4">Seller • Payments</Typography>
        <Button 
          variant="outlined"
          startIcon={<ExportIcon />}
          onClick={() => setExportModalOpen(true)}
          sx={{ 
            textTransform: 'none',
            fontWeight: 600
          }}
        >
          Export Payments
        </Button>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}><StatCard title="Total Payments" value={stats.totalPayments} /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard title="Total Revenue" value={`₹${stats.totalRevenue.toLocaleString()}`} /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard title="Average Payment" value={`₹${stats.averagePayment.toLocaleString()}`} /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard title="Refunds" value={`${stats.refundsCount} • ₹${stats.refundsAmount.toLocaleString()}`} /></Grid>
      </Grid>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="subtitle1" gutterBottom>Latest Payment</Typography>
        <Typography variant="body2" color="text.secondary">
          {stats.lastPaymentAt ? new Date(stats.lastPaymentAt).toLocaleString() : 'No payments yet.'}
        </Typography>
      </Paper>

      <ExportModal 
        open={exportModalOpen} 
        onClose={() => setExportModalOpen(false)} 
        type="payments" 
      />
    </Box>
  );
};

export default SellerPaymentsPage;


