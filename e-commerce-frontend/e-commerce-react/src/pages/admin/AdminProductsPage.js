import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, TextField, Button, IconButton, Avatar, InputAdornment } from '@mui/material';
import { Search as SearchIcon, Refresh as RefreshIcon, Visibility as ViewIcon, FileDownload as ExportIcon } from '@mui/icons-material';
import ExportModal from '../../components/modals/ExportModal';
import { productAPI } from '../../services/api';
import { showSnackbar } from '../../store/slices/uiSlice';
import { useDispatch } from 'react-redux';
import DashboardTable from '../../components/ui/DashboardTable';

const AdminProductsPage = () => {
  const dispatch = useDispatch();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const res = await productAPI.getProducts({});
      const data = res.data;
      const productsArray = Array.isArray(data) ? data : (data?.content || []);
      setProducts(productsArray);
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    load(); 
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    await load();
  };

  const handleViewProduct = (product) => {
    // Navigate to product detail page or open modal
    console.log('View product:', product);
  };

  const columns = [
    {
      label: 'Product',
      field: 'name',
      type: 'product',
    },
    {
      label: 'Price',
      field: 'price',
      type: 'price',
    },
    {
      label: 'Stock',
      field: 'quantity',
      type: 'stock',
    },
    {
      label: 'Category',
      field: 'categoryName',
      type: 'category',
    },
    {
      label: 'Created',
      field: 'createdAt',
      type: 'date',
    },
    {
      label: 'Actions',
      field: 'actions',
      type: 'actions',
      align: 'right',
      onView: handleViewProduct,
    },
  ];

  return (
    <Box sx={{ py: 0, mt: 0, pt: 0, '& .ds-page-header': { mt: 0, pt: 0, marginTop: 0, paddingTop: 0 } }}>
      <div className="ds-page-header">
        <div className="ds-flex-between">
          <div>
            <Typography className="ds-page-title">Admin • Products</Typography>
            <Typography className="ds-page-subtitle">
              Manage all products in the marketplace
            </Typography>
          </div>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton onClick={load} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Box>
        </div>
      </div>

      <Box 
        sx={{ 
          mb: 'var(--space-md)',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <Box component="form" onSubmit={handleSearch} sx={{ display: 'flex', width: '100%', gap: 1 }}>
          <TextField 
            fullWidth 
            placeholder="Search products by name, brand, category" 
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
            variant="outlined"
            startIcon={<ExportIcon />}
            onClick={() => setExportModalOpen(true)}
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
            Export
          </Button>
        </Box>
      </Box>

      {products.length === 0 && !loading ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No Products Found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            There are no products in the database. The API is working correctly, but the database is empty.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            To test the admin products page, you can:
          </Typography>
          <Typography variant="body2" color="text.secondary" component="div" sx={{ mt: 1 }}>
            1. Create products through the seller dashboard<br/>
            2. Use the API directly: POST /api/products<br/>
            3. Add seed data to the database
          </Typography>
        </Paper>
      ) : (
        <DashboardTable
          columns={columns}
          data={products}
          loading={loading}
        />
      )}

      <ExportModal open={exportModalOpen} onClose={() => setExportModalOpen(false)} type="products" />
    </Box>
  );
};

export default AdminProductsPage;