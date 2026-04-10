import React, { useEffect, useState } from 'react';
import { Box, Grid, Paper, Typography, TextField, Button, Card, CardContent } from '@mui/material';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { analyticsAPI, productAPI, categoryAPI } from '../../services/api';
import { useDispatch } from 'react-redux';
import { showSnackbar } from '../../store/slices/uiSlice';

const toISODate = (d) => d.toISOString().slice(0, 10);

const StatCard = ({ title, value }) => {
  return (
    <Card
      sx={{
        height: '100%',
        minHeight: '120px',
        width: '100%',
        background: 'var(--background-color)',
        border: '1px solid var(--border-color)',
        borderRadius: '3px',
        boxShadow: 'var(--shadow-sm)',
        transition: 'var(--transition-normal)',
        position: 'relative',
        overflow: 'hidden',
        borderColor: 'var(--primary-color)',
        display: 'flex',
        flexDirection: 'column',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: 'linear-gradient(90deg, var(--primary-color), var(--primary-light))',
          opacity: 1
        },
        '&:hover': { transform: 'translateY(-2px)', boxShadow: 'var(--shadow-md)' }
      }}
    >
      <CardContent sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', gap: 1, minHeight: 0 }}>
        <Box sx={{ minHeight: '20px' }}>
          <Typography 
            variant="caption" 
            sx={{ 
              color: 'var(--text-secondary)', 
              fontWeight: 600, 
              textTransform: 'uppercase', 
              letterSpacing: '0.8px',
              fontSize: '0.75rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              display: 'block'
            }}
          >
            {title}
          </Typography>
        </Box>
        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', minHeight: '60px' }}>
          <Typography 
            variant="h5" 
            sx={{ 
              color: 'var(--text-primary)', 
              fontWeight: 700, 
              lineHeight: 1.1,
              fontSize: { xs: '1.25rem', sm: '1.4rem', md: '1.6rem' },
              wordBreak: 'break-word',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              width: '100%'
            }}
          >
            {value}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

const AdminAnalyticsPage = () => {
  const dispatch = useDispatch();
  const [from, setFrom] = useState(new Date(Date.now() - 7 * 24 * 3600 * 1000));
  const [to, setTo] = useState(new Date());
  const [overview, setOverview] = useState({ gmv: 0, netSales: 0, ordersCount: 0, itemsSold: 0, discountsTotal: 0, refundsTotal: 0, aov: 0 });
  const [topProducts, setTopProducts] = useState([]);
  const [byCategory, setByCategory] = useState([]);
  const [loading, setLoading] = useState(false);

  // Admin Analytics - Purple/Teal theme
  const categoryColors = ['#9c27b0', '#00bcd4', '#4caf50', '#ff9800', '#f44336', '#795548', '#607d8b', '#3f51b5'];
  const palette = {
    revenue: '#9c27b0', // purple
    orders: '#00bcd4', // teal
    items: '#4caf50', // green
    qty: '#00bcd4', // teal
    axisGrid: '#e0e0e0'
  };

  const enrichTopProducts = async (rows) => {
    const enriched = await Promise.all((rows || []).map(async (row) => {
      const productId = row.productId || row.id;
      if (!productId) return row;
      try {
        const res = await productAPI.getProductById(productId);
        const p = res.data || {};
        return {
          ...row,
          productName: row.productName || p.name,
          productImage: row.productImage || (p.imageUrls && p.imageUrls[0]) || p.imageUrl || '',
        };
      } catch (_) {
        return row;
      }
    }));
    return enriched;
  };

  const enrichCategories = async (rows) => {
    const enriched = await Promise.all((rows || []).map(async (row) => {
      const categoryId = row.categoryId || row.id;
      if (!categoryId) return row;
      try {
        const res = await categoryAPI.getCategoryById(categoryId);
        const c = res.data || {};
        return {
          ...row,
          categoryName: row.categoryName || c.name,
          categoryImage: row.categoryImage || c.imageUrl || '',
        };
      } catch (_) {
        return row;
      }
    }));
    return enriched;
  };

  const load = async () => {
    try {
      setLoading(true);
      const params = { from: toISODate(from), to: toISODate(to) };
      const [ovRes, topRes, catRes] = await Promise.all([
        analyticsAPI.getAdminOverview(params),
        analyticsAPI.getAdminTopProducts({ ...params, limit: 8 }),
        analyticsAPI.getAdminByCategory(params),
      ]);
      setOverview(ovRes.data || {});
      const enriched = await enrichTopProducts(topRes.data || []);
      setTopProducts(enriched);
      const enrichedCats = await enrichCategories(catRes.data || []);
      setByCategory(enrichedCats);
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ py: 0, mt: 3, pt: 0, '& .ds-page-header': { mt: 0, pt: 0, marginTop: 0, paddingTop: 0 } }}>
        <Box display="flex" gap={2} alignItems="center" mb={3}>
          <Typography variant="h4" sx={{ flex: 1 }}>Admin • Analytics</Typography>
          <DatePicker 
            label="From" 
            value={from} 
            onChange={(v) => setFrom(v)} 
            renderInput={(params) => <TextField {...params} size="small" />} 
          />
          <DatePicker 
            label="To" 
            value={to} 
            onChange={(v) => setTo(v)} 
            renderInput={(params) => <TextField {...params} size="small" />} 
          />
          <Button variant="contained" onClick={load} disabled={loading}>Apply</Button>
        </Box>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={2.4} sx={{ display: 'flex' }}>
            <StatCard title="GMV" value={`₹${Number(overview.gmv || 0).toLocaleString()}`} />
          </Grid>
          <Grid item xs={12} sm={6} md={2.4} sx={{ display: 'flex' }}>
            <StatCard title="Net Sales" value={`₹${Number(overview.netSales || 0).toLocaleString()}`} />
          </Grid>
          <Grid item xs={12} sm={6} md={2.4} sx={{ display: 'flex' }}>
            <StatCard title="Orders" value={Number(overview.ordersCount || 0)} />
          </Grid>
          <Grid item xs={12} sm={6} md={2.4} sx={{ display: 'flex' }}>
            <StatCard title="Items Sold" value={Number(overview.itemsSold || 0)} />
          </Grid>
          <Grid item xs={12} sm={6} md={2.4} sx={{ display: 'flex' }}>
            <StatCard title="AOV" value={`₹${Number(overview.aov || 0).toLocaleString()}`} />
          </Grid>
        </Grid>

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>Top Products</Typography>
              {topProducts.length === 0 ? (
                <Typography variant="body2" color="text.secondary">No data</Typography>
              ) : (
                <Box sx={{ height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topProducts.map(p => ({
                      name: (p.productName || p.name || `#${p.productId}`).slice(0, 14),
                      revenue: Number(p.net || p.netSales || p.revenue || 0),
                      qty: Number(p.quantity || p.itemsSold || 0),
                    }))}>
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} interval={0} angle={-15} textAnchor="end" height={50} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip formatter={(v, n) => n === 'revenue' ? [`₹${Number(v).toLocaleString()}`, 'Revenue'] : [v, 'Qty']} />
                      <Legend />
                      <Bar dataKey="revenue" name="Revenue" fill={palette.revenue} radius={[3,3,0,0]} />
                      <Bar dataKey="qty" name="Qty" fill={palette.qty} radius={[3,3,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>Revenue by Category</Typography>
              {byCategory.length === 0 ? (
                <Typography variant="body2" color="text.secondary">No data</Typography>
              ) : (
                <Box sx={{ height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={byCategory.map((c, i) => ({
                          name: c.categoryName || `#${c.categoryId}`,
                          value: Number(c.net || c.netSales || c.revenue || 0),
                        }))}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={90}
                        innerRadius={50}
                        paddingAngle={2}
                      >
                        {byCategory.map((_, i) => (
                          <Cell key={i} fill={categoryColors[i % categoryColors.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v, n) => [`₹${Number(v).toLocaleString()}`, n]} />
                      <Legend verticalAlign="bottom" height={24} />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </LocalizationProvider>
  );
};

export default AdminAnalyticsPage;