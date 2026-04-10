import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, TextField, Grid, Button, IconButton, FormControl, InputLabel, Select, MenuItem, InputAdornment } from '@mui/material';
import { Add as AddIcon, Refresh as RefreshIcon, Search as SearchIcon } from '@mui/icons-material';
import { categoryAPI } from '../../services/api';
import { showSnackbar } from '../../store/slices/uiSlice';
import { useDispatch } from 'react-redux';
import Modal from '../../components/ui/Modal';
import DashboardTable from '../../components/ui/DashboardTable';

const AdminCategoriesPage = () => {
  const dispatch = useDispatch();
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    imageUrl: '',
    parentId: null,
    isActive: true
  });

  const loadCategories = async () => {
    try {
      setLoading(true);
      const res = await categoryAPI.getCategories();
      setCategories(res.data || []);
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    await loadCategories();
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '', imageUrl: '', parentId: null, isActive: true });
    setModalOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setForm({ ...category });
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handleSave = async () => {
    try {
      if (editing) {
        await categoryAPI.updateCategory(editing.id, form);
        dispatch(showSnackbar({ message: 'Category updated successfully', severity: 'success' }));
      } else {
        await categoryAPI.createCategory(form);
        dispatch(showSnackbar({ message: 'Category created successfully', severity: 'success' }));
      }
      setModalOpen(false);
      loadCategories();
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    
    try {
      await categoryAPI.deleteCategory(id);
      dispatch(showSnackbar({ message: 'Category deleted successfully', severity: 'info' }));
      loadCategories();
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const updateField = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const filteredCategories = categories.filter(cat => 
    cat.name.toLowerCase().includes(search.toLowerCase()) ||
    (cat.description && cat.description.toLowerCase().includes(search.toLowerCase()))
  );

  const columns = [
    {
      label: 'Category',
      field: 'name',
      type: 'category-info',
    },
    {
      label: 'Status',
      field: 'isActive',
      type: 'category-status',
    },
    {
      label: 'Parent Category',
      field: 'parentName',
      type: 'parent-category',
    },
    {
      label: 'Products',
      field: 'productCount',
      type: 'number',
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
      onDelete: (category) => handleDelete(category.id),
    },
  ];

  return (
    <Box sx={{ py: 0, mt: 0, pt: 0, '& .ds-page-header': { mt: 0, pt: 0, marginTop: 0, paddingTop: 0 } }}>
      <div className="ds-page-header">
        <div className="ds-flex-between">
          <div>
            <Typography className="ds-page-title">Admin • Categories</Typography>
            <Typography className="ds-page-subtitle">
              Manage product categories and hierarchy
            </Typography>
          </div>
          <div className="ds-flex-between ds-gap-sm">
            <IconButton onClick={loadCategories} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </div>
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
            placeholder="Search categories by name or description" 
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
            startIcon={<AddIcon />}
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
            Add Category
          </Button>
        </Box>
      </Box>

      <DashboardTable
        columns={columns}
        data={filteredCategories}
        loading={loading}
      />

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? 'Edit Category' : 'Add Category'}
        maxWidth="md"
        actions={
          <>
            <Button variant="outlined" onClick={closeModal}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.name}>Save</Button>
          </>
        }
      >
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField 
              fullWidth 
              label="Category Name" 
              value={form.name} 
              onChange={(e) => updateField('name', e.target.value)} 
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField 
              fullWidth 
              label="Image URL" 
              value={form.imageUrl} 
              onChange={(e) => updateField('imageUrl', e.target.value)} 
            />
          </Grid>
          <Grid item xs={12}>
            <TextField 
              fullWidth 
              multiline 
              minRows={3} 
              label="Description" 
              value={form.description} 
              onChange={(e) => updateField('description', e.target.value)} 
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel id="parent-category-label">Parent Category</InputLabel>
              <Select
                labelId="parent-category-label"
                label="Parent Category"
                value={form.parentId ?? ''}
                onChange={(e) => {
                  const value = e.target.value;
                  updateField('parentId', value === '' ? null : value);
                }}
              >
                <MenuItem value=""><em>None (Root)</em></MenuItem>
                {categories
                  .filter((c) => !editing || c.id !== editing.id)
                  .map((c) => (
                    <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                  ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box display="flex" alignItems="center" gap={1}>
              <input 
                type="checkbox" 
                checked={form.isActive} 
                onChange={(e) => updateField('isActive', e.target.checked)}
              />
              <Typography variant="body2">Active</Typography>
            </Box>
          </Grid>
        </Grid>
      </Modal>
    </Box>
  );
};

export default AdminCategoriesPage;