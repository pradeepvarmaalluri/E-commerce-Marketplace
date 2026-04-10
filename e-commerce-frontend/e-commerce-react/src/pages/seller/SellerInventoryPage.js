import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Box, Paper, Typography, Button, IconButton, TextField, Grid, Divider, Avatar, Card, CardContent, CardMedia, Chip } from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Close as CloseIcon, AddPhotoAlternate as AddPhotoIcon, FileUpload as ImportIcon, Download as DownloadIcon } from '@mui/icons-material';
import ImportModal from '../../components/modals/ImportModal';
import { productAPI, categoryAPI } from '../../services/api';
import { createProduct } from '../../store/slices/productSlice';
import Modal from '../../components/ui/Modal';
import { showSnackbar } from '../../store/slices/uiSlice';
import DashboardTable from '../../components/ui/DashboardTable';

const emptyProduct = { name: '', price: '', quantity: '', description: '', imageUrls: [], categoryId: '', brand: '', color: '', size: '' };

const ImagePreviewCard = ({ url, onRemove, index }) => (
  <Card sx={{ width: 120, height: 120, position: 'relative', m: 0.5 }}>
    <CardMedia
      component="img"
      height="80"
      image={url}
      alt={`Product image ${index + 1}`}
      sx={{ objectFit: 'cover' }}
      onError={(e) => {
        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjgwIiB2aWV3Qm94PSIwIDAgMTIwIDgwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iODAiIGZpbGw9IiNmNWY1ZjUiLz48dGV4dCB4PSI2MCIgeT0iNDAiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiIgZmlsbD0iIzk5OTk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+SW1hZ2UgRXJyb3I8L3RleHQ+PC9zdmc+';
      }}
    />
    <CardContent sx={{ p: 1, '&:last-child': { pb: 1 } }}>
      <Typography variant="caption" noWrap sx={{ fontSize: '0.7rem' }}>
        {url.length > 20 ? `${url.substring(0, 20)}...` : url}
      </Typography>
    </CardContent>
    <IconButton
      size="small"
      onClick={onRemove}
      sx={{
        position: 'absolute',
        top: 4,
        right: 4,
        bgcolor: 'rgba(0,0,0,0.5)',
        color: 'white',
        '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' },
        width: 20,
        height: 20,
        fontSize: '0.8rem'
      }}
    >
      <CloseIcon fontSize="small" />
    </IconButton>
  </Card>
);

const SellerInventoryPage = () => {
  const dispatch = useDispatch();
  const { isLoading } = useSelector((s) => s.products);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [importOpen, setImportOpen] = useState(false);

  const loadSellerProducts = async () => {
    try {
      const res = await productAPI.getSellerProducts();
      setProducts(res.data || []);
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const loadCategories = async () => {
    try {
      const res = await categoryAPI.getCategories();
      setCategories(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      // non-blocking
    }
  };

  useEffect(() => { loadSellerProducts(); loadCategories(); }, []);

  const openCreate = () => { 
    setEditing(null); 
    setForm(emptyProduct); 
    setNewImageUrl(''); 
    setModalOpen(true); 
  };
  const openEdit = (p) => { 
    setEditing(p); 
    setForm({ 
      name: p.name || '',
      price: p.price ?? '',
      quantity: p.quantity ?? '',
      description: p.description || '',
      imageUrls: Array.isArray(p.imageUrls) ? p.imageUrls : [],
      categoryId: p.categoryId || '',
      brand: p.brand || '',
      color: p.color || '',
      size: p.size || '',
    }); 
    setNewImageUrl(''); 
    setModalOpen(true); 
  };
  const closeModal = () => setModalOpen(false);

  const handleSave = async () => {
    try {
      if (editing) {
        const payload = {
          ...form,
          price: form.price === '' ? null : Number(form.price),
          quantity: form.quantity === '' ? null : Number(form.quantity),
          categoryId: form.categoryId ? Number(form.categoryId) : null,
        };
        await productAPI.updateSellerProduct(editing.id, payload);
        dispatch(showSnackbar({ message: 'Product updated', severity: 'success' }));
      } else {
        const payload = {
          ...form,
          price: form.price === '' ? null : Number(form.price),
          quantity: form.quantity === '' ? null : Number(form.quantity),
          categoryId: form.categoryId ? Number(form.categoryId) : null,
        };
        await dispatch(createProduct(payload)).unwrap();
        dispatch(showSnackbar({ message: 'Product created', severity: 'success' }));
      }
      setModalOpen(false);
      loadSellerProducts();
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const handleDelete = async (id) => {
    try {
      await productAPI.deleteSellerProduct(id);
      dispatch(showSnackbar({ message: 'Product deleted', severity: 'info' }));
      loadSellerProducts();
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const updateField = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const addImageUrl = () => {
    if (newImageUrl.trim() && !form.imageUrls.includes(newImageUrl.trim())) {
      setForm(prev => ({
        ...prev,
        imageUrls: [...prev.imageUrls, newImageUrl.trim()]
      }));
      setNewImageUrl('');
    }
  };

  const removeImageUrl = (index) => {
    setForm(prev => ({
      ...prev,
      imageUrls: prev.imageUrls.filter((_, i) => i !== index)
    }));
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addImageUrl();
    }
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
      onEdit: openEdit,
      onDelete: (product) => handleDelete(product.id),
    },
  ];

  return (
    <Box sx={{ py: 0, mt: 0, pt: 0, '& .ds-page-header': { mt: 0, pt: 0, marginTop: 0, paddingTop: 0 } }}>
      <div className="ds-page-header">
        <div className="ds-flex-between">
          <div>
            <Typography className="ds-page-title">Inventory</Typography>
            <Typography className="ds-page-subtitle">
              Manage your product inventory
            </Typography>
          </div>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button onClick={() => setImportOpen(true)} startIcon={<ImportIcon />} variant="outlined">
              Import
            </Button>
            <Button onClick={openCreate} startIcon={<AddIcon />} variant="contained">
              Add Product
            </Button>
          </Box>
        </div>
      </div>

      <DashboardTable
        columns={columns}
        data={products}
        loading={isLoading}
      />

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? 'Edit Product' : 'Add Product'}
        maxWidth="md"
        actions={
          <>
            <Button variant="outlined" onClick={closeModal}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.name || !form.price}>Save</Button>
          </>
        }
      >
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField fullWidth label="Name" value={form.name} onChange={(e) => updateField('name', e.target.value)} />
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField fullWidth type="number" label="Price" value={form.price} onChange={(e) => updateField('price', e.target.value)} />
          </Grid>
          <Grid item xs={6} md={3}>
            <TextField fullWidth type="number" label="Quantity" value={form.quantity} onChange={(e) => updateField('quantity', e.target.value)} />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField fullWidth select label="Category" value={form.categoryId} onChange={(e) => updateField('categoryId', e.target.value)} SelectProps={{ native: true }} InputLabelProps={{ shrink: true }}>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField fullWidth label="Brand" value={form.brand} onChange={(e) => updateField('brand', e.target.value)} />
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField fullWidth label="Color" value={form.color} onChange={(e) => updateField('color', e.target.value)} />
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField fullWidth label="Size" value={form.size} onChange={(e) => updateField('size', e.target.value)} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth multiline minRows={3} label="Description" value={form.description} onChange={(e) => updateField('description', e.target.value)} />
          </Grid>
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>Product Images</Typography>
            
            {/* Image URL Input */}
            <Box display="flex" gap={1} mb={2}>
              <TextField
                fullWidth
                label="Add Image URL"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter image URL and press Enter or click Add"
                helperText="Enter one image URL at a time"
              />
              <Button
                startIcon={<AddPhotoIcon />}
                onClick={addImageUrl}
                disabled={!newImageUrl.trim() || form.imageUrls.includes(newImageUrl.trim())}
                sx={{ 
                  minWidth: 100,
                  height: '56px', // Same height as TextField
                  backgroundColor: '#fc8019',
                  color: 'white',
                  border: '1px solid transparent',
                  '&:hover': {
                    backgroundColor: 'white',
                    color: '#fc8019',
                    borderColor: '#fc8019',
                  },
                  '&.Mui-disabled': {
                    backgroundColor: 'rgba(0, 0, 0, 0.12)',
                    color: 'rgba(0, 0, 0, 0.26)',
                    borderColor: 'transparent',
                  }
                }}
              >
                Add
              </Button>
            </Box>

            {/* Image Previews */}
            {form.imageUrls.length > 0 && (
              <Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {form.imageUrls.length} image(s) added
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
                  {form.imageUrls.map((url, index) => (
                    <ImagePreviewCard
                      key={index}
                      url={url}
                      index={index}
                      onRemove={() => removeImageUrl(index)}
                    />
                  ))}
                </Box>
              </Box>
            )}

            {form.imageUrls.length === 0 && (
              <Box 
                sx={{ 
                  border: '2px dashed #ccc', 
                  borderRadius: 2, 
                  p: 3, 
                  textAlign: 'center',
                  bgcolor: 'grey.50'
                }}
              >
                <AddPhotoIcon sx={{ fontSize: 48, color: 'grey.400', mb: 1 }} />
                <Typography variant="body2" color="text.secondary">
                  No images added yet. Add image URLs above to see previews here.
                </Typography>
              </Box>
            )}
          </Grid>
        </Grid>
      </Modal>

      <ImportModal open={importOpen} onClose={() => setImportOpen(false)} onImportSuccess={loadSellerProducts} />
    </Box>
  );
};

export default SellerInventoryPage;