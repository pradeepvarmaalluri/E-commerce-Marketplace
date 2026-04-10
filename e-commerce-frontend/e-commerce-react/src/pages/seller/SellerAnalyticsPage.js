import React, { useEffect, useState } from 'react';
import { Box, Grid, Paper, Typography, TextField, Button, Card, CardContent, FormControl, InputLabel, Select, MenuItem, Avatar } from '@mui/material';
import { FileDownload as ExportIcon } from '@mui/icons-material';
import ExportModal from '../../components/modals/ExportModal';
import { PieChart, Pie, Cell } from 'recharts';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { analyticsAPI, authAPI, orderAPI, productAPI } from '../../services/api';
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

const SellerAnalyticsPage = () => {
  const dispatch = useDispatch();
  const [from, setFrom] = useState(new Date(Date.now() - 7 * 24 * 3600 * 1000));
  const [to, setTo] = useState(new Date());
  const [overview, setOverview] = useState({ gmv: 0, netSales: 0, ordersCount: 0, itemsSold: 0, discountsTotal: 0, refundsTotal: 0, aov: 0 });
  const [timeseries, setTimeseries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [avgNet, setAvgNet] = useState(0);
  const [sellerId, setSellerId] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [byCategory, setByCategory] = useState([]);
  const [datePreset, setDatePreset] = useState('custom');
  const [exportModalOpen, setExportModalOpen] = useState(false);
  // Seller Analytics - Orange/Blue theme
  const categoryColors = ['#fc8019', '#0288d1', '#2e7d32', '#ed6c02', '#1565c0', '#9c27b0', '#6d4c41', '#455a64'];
  const palette = {
    revenue: '#fc8019', // primary brand orange
    orders: '#0288d1', // blue
    items: '#2e7d32', // green
    qty: '#0288d1', // blue
    axisGrid: '#e0e0e0'
  };

  const load = async () => {
    try {
      setLoading(true);
      const params = { from: toISODate(from), to: toISODate(to) };
      const [ovRes, tsRes] = await Promise.all([
        analyticsAPI.getSellerOverview(params),
        analyticsAPI.getSellerTimeseries(params),
      ]);
      setOverview(ovRes.data || {});
      // Normalize timeseries rows to a consistent shape
      const ts = (tsRes.data || []).map((r) => ({
        date: r.date || r.aggDate || r.day || '',
        orders: Number(r.orders || r.ordersCount || 0),
        net: Number(r.net || r.netSales || r.revenue || 0),
        gmv: Number(r.gmv || 0),
        items: Number(r.items || r.itemsSold || 0),
      })).sort((a, b) => (a.date > b.date ? 1 : -1));
      setTimeseries(ts);
      if (ts.length) {
        const totalNet = ts.reduce((s, r) => s + (Number(r.net) || 0), 0);
        setAvgNet(Math.round(totalNet / ts.length));
      } else {
        setAvgNet(0);
      }

      // Build Top Products and Revenue by Category from seller orders if sellerId is known
      if (sellerId) {
        const [ordersRes, sellerProductsRes] = await Promise.all([
          orderAPI.getOrdersBySeller(sellerId, { size: 1000, sort: 'orderDate,desc' }),
          productAPI.getSellerProducts(),
        ]);
        const ordersRaw = Array.isArray(ordersRes.data) ? ordersRes.data : (ordersRes.data?.content || []);
        const sellerProducts = Array.isArray(sellerProductsRes.data) ? sellerProductsRes.data : [];
        const fromMs = new Date(params.from).getTime();
        const toMs = new Date(params.to).getTime() + 24*3600*1000 - 1;
        const orders = ordersRaw.filter(o => {
          const t = new Date(o.orderDate).getTime();
          return !isNaN(t) && t >= fromMs && t <= toMs;
        });

        // Map productId -> { name, image, categoryId, categoryName }
        const productMeta = new Map();
        for (const p of sellerProducts) {
          productMeta.set(Number(p.id), {
            name: p.name,
            image: (p.imageUrls && p.imageUrls[0]) || p.imageUrl || '',
            categoryId: p.categoryId,
            categoryName: p.categoryName,
          });
        }

        // Aggregate per product
        const productAgg = new Map();
        for (const o of orders) {
          const items = o.orderItems || [];
          for (const it of items) {
            if (Number(it.sellerId) !== Number(sellerId)) continue;
            const pid = Number(it.productId);
            const meta = productMeta.get(pid) || {};
            const key = pid || it.productName || `unknown-${Math.random()}`;
            const revenue = Number(it.price || 0) * Number(it.quantity || 0);
            const prev = productAgg.get(key) || { productId: pid, productName: it.productName || meta.name || `#${pid}`, qty: 0, net: 0, productImage: it.productImage || meta.image || '' };
            productAgg.set(key, { ...prev, qty: prev.qty + Number(it.quantity || 0), net: prev.net + revenue });
          }
        }
        const topList = Array.from(productAgg.values()).sort((a,b) => b.net - a.net).slice(0, 8);
        setTopProducts(topList);

        // Aggregate per category
        const catAgg = new Map();
        for (const o of orders) {
          const items = o.orderItems || [];
          for (const it of items) {
            if (Number(it.sellerId) !== Number(sellerId)) continue;
            const pid = Number(it.productId);
            const meta = productMeta.get(pid) || {};
            const cname = meta.categoryName || 'Uncategorized';
            const revenue = Number(it.price || 0) * Number(it.quantity || 0);
            const prev = catAgg.get(cname) || { categoryName: cname, net: 0 };
            catAgg.set(cname, { categoryName: cname, net: prev.net + revenue });
          }
        }
        setByCategory(Array.from(catAgg.values()).sort((a,b)=> b.net - a.net));
      }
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

  // Auto-refresh when dates change
  useEffect(() => { if (sellerId) load(); }, [from, to, sellerId]);

  const handleDatePresetChange = (preset) => {
    setDatePreset(preset);
    const now = new Date();
    switch (preset) {
      case '7d':
        setFrom(new Date(now.getTime() - 7 * 24 * 3600 * 1000));
        setTo(now);
        break;
      case '30d':
        setFrom(new Date(now.getTime() - 30 * 24 * 3600 * 1000));
        setTo(now);
        break;
      case '90d':
        setFrom(new Date(now.getTime() - 90 * 24 * 3600 * 1000));
        setTo(now);
        break;
      default:
        // Keep current dates for 'custom'
        break;
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ py: 0, mt: 0, pt: 0, '& .ds-page-header': { mt: 0, pt: 0, marginTop: 0, paddingTop: 0 } }}>
        <Box display="flex" gap={2} alignItems="center" mb={3}>
          <Typography variant="h4" sx={{ flex: 1 }}>Seller • Analytics</Typography>
          <Button 
            variant="outlined"
            startIcon={<ExportIcon />}
            onClick={() => setExportModalOpen(true)}
            sx={{ 
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            Export Analytics
          </Button>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Period</InputLabel>
            <Select
              value={datePreset}
              label="Period"
              onChange={(e) => handleDatePresetChange(e.target.value)}
            >
              <MenuItem value="7d">Last 7 days</MenuItem>
              <MenuItem value="30d">Last 30 days</MenuItem>
              <MenuItem value="90d">Last 90 days</MenuItem>
              <MenuItem value="custom">Custom</MenuItem>
            </Select>
          </FormControl>
          <DatePicker 
            label="From" 
            value={from} 
            onChange={(v) => { setFrom(v); setDatePreset('custom'); }} 
            renderInput={(params) => <TextField {...params} size="small" />} 
          />
          <DatePicker 
            label="To" 
            value={to} 
            onChange={(v) => { setTo(v); setDatePreset('custom'); }} 
            renderInput={(params) => <TextField {...params} size="small" />} 
          />
          <Button variant="contained" onClick={load} disabled={loading}>Refresh</Button>
        </Box>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}><StatCard title="GMV" value={`₹${Number(overview.gmv || 0).toLocaleString()}`} /></Grid>
          <Grid item xs={12} sm={6} md={3}><StatCard title="Net Sales" value={`₹${Number(overview.netSales || 0).toLocaleString()}`} /></Grid>
          <Grid item xs={12} sm={6} md={2}><StatCard title="Orders" value={Number(overview.ordersCount || 0)} /></Grid>
          <Grid item xs={12} sm={6} md={2}><StatCard title="Items Sold" value={Number(overview.itemsSold || 0)} /></Grid>
          <Grid item xs={12} sm={6} md={2}><StatCard title="AOV" value={`₹${Number(overview.aov || 0).toLocaleString()}`} /></Grid>
        </Grid>

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
        <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>Daily Revenue</Typography>
              {timeseries.length === 0 ? (
                <Typography variant="body2" color="text.secondary">No data for selected range.</Typography>
              ) : (
                <Box sx={{ height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={timeseries} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={palette.axisGrid} />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12 }}
                        tickFormatter={(d) => {
                          const date = new Date(d);
                          return `${date.getDate()}/${date.getMonth() + 1}`;
                        }}
                        angle={-45}
                        textAnchor="end"
                        height={60}
                      />
                      <YAxis
                        tick={{ fontSize: 12 }}
                        tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`}
                      />
                      <Tooltip
                        labelFormatter={(d) => new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        formatter={(v) => [`₹${Number(v).toLocaleString()}`, 'Revenue']}
                      />
                      <Bar dataKey="net" name="Revenue" fill={palette.revenue} radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
              </Box>
              )}
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>Orders & Items Trend</Typography>
              {timeseries.length === 0 ? (
              <Typography variant="body2" color="text.secondary">No data for selected range.</Typography>
              ) : (
                <Box sx={{ height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={timeseries} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={palette.axisGrid} />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12 }}
                        tickFormatter={(d) => {
                          const date = new Date(d);
                          return `${date.getDate()}/${date.getMonth() + 1}`;
                        }}
                        angle={-45}
                        textAnchor="end"
                        height={60}
                      />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip
                        labelFormatter={(d) => new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        formatter={(v, n) => [Number(v), n === 'orders' ? 'Orders' : 'Items Sold']}
                      />
                      <Legend iconType="circle" />
                      <Line type="monotone" dataKey="orders" name="Orders" stroke={palette.orders} strokeWidth={2} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="items" name="Items Sold" stroke={palette.items} strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* Seller Top Products & Revenue by Category */}
        <Grid container spacing={2} sx={{ mt: 2 }}>
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>Top Products</Typography>
              {topProducts.length === 0 ? (
                <Typography variant="body2" color="text.secondary">No data</Typography>
              ) : (
                <Box sx={{ height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topProducts.map(p => ({
                      name: (p.productName || `#${p.productId}`).slice(0, 14),
                      revenue: Number(p.net || 0),
                      qty: Number(p.qty || 0),
                    }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke={palette.axisGrid} />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} interval={0} angle={-15} textAnchor="end" height={50} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip formatter={(v, n) => n === 'revenue' ? [`₹${Number(v).toLocaleString()}`, 'Revenue'] : [v, 'Qty']} />
                      <Legend iconType="circle" />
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
                        data={byCategory.map((c) => ({
                          name: c.categoryName || 'Uncategorized',
                          value: Number(c.net || 0),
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
                      <Legend verticalAlign="bottom" height={24} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
          </Box>
              )}
        </Paper>
          </Grid>
        </Grid>

        <ExportModal 
          open={exportModalOpen} 
          onClose={() => setExportModalOpen(false)} 
          type="payments" 
        />
      </Box>
    </LocalizationProvider>
  );
};

export default SellerAnalyticsPage;




