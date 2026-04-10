import React, { useEffect, useState } from 'react';
import { Box, Paper, Typography, TextField, Button, IconButton, Chip, InputAdornment } from '@mui/material';
import { Refresh as RefreshIcon, Search as SearchIcon, FileDownload as ExportIcon } from '@mui/icons-material';
import ExportModal from '../../components/modals/ExportModal';
import { userAPI } from '../../services/api';
import { showSnackbar } from '../../store/slices/uiSlice';
import { useDispatch } from 'react-redux';
import Modal from '../../components/ui/Modal';
import DashboardTable from '../../components/ui/DashboardTable';

const AdminUsersPage = () => {
  const dispatch = useDispatch();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'BUYER',
    isActive: true
  });
  const [exportModalOpen, setExportModalOpen] = useState(false);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await userAPI.getUsers({ search, size: 50, sort: 'createdAt,desc' });
      const data = res.data;
      setUsers(Array.isArray(data) ? data : (data?.content || []));
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    await loadUsers();
  };

  const openEdit = (user) => {
    setEditing(user);
    setForm({ 
      name: user.name || '', 
      email: user.email || '', 
      role: user.role || 'BUYER',
      isActive: user.isActive !== false
    });
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handleSave = async () => {
    try {
      await userAPI.updateUserRole(editing.id, form.role);
      dispatch(showSnackbar({ message: 'User role updated successfully', severity: 'success' }));
      setModalOpen(false);
      loadUsers();
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };


  const columns = [
    {
      label: 'User',
      field: 'name',
      type: 'avatar',
    },
    {
      label: 'Contact',
      field: 'email',
      type: 'contact',
    },
    {
      label: 'Role',
      field: 'role',
      type: 'role',
    },
    {
      label: 'Status',
      field: 'isActive',
      type: 'status',
    },
    {
      label: 'Joined',
      field: 'createdAt',
      type: 'date',
    },
    {
      label: 'Actions',
      field: 'actions',
      type: 'actions',
      align: 'right',
      onEdit: openEdit,
    },
  ];

  return (
    <Box sx={{ py: 0, mt: 0, pt: 0, '& .ds-page-header': { mt: 0, pt: 0, marginTop: 0, paddingTop: 0 } }}>
      <div className="ds-page-header">
        <div className="ds-flex-between">
          <div>
            <Typography className="ds-page-title">Admin • Users</Typography>
            <Typography className="ds-page-subtitle">
              Manage user accounts and permissions
            </Typography>
          </div>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton onClick={loadUsers} disabled={loading}>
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
            placeholder="Search users by name or email" 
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

      <DashboardTable
        columns={columns}
        data={users}
        loading={loading}
      />

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title="Edit User Role"
        maxWidth="sm"
        actions={
          <>
            <Button variant="outlined" onClick={closeModal}>Cancel</Button>
            <Button onClick={handleSave}>Save Changes</Button>
          </>
        }
      >
        <Box display="flex" flexDirection="column" gap={2}>
          <TextField 
            fullWidth 
            label="Name" 
            value={form.name} 
            disabled
          />
          <TextField 
            fullWidth 
            label="Email" 
            value={form.email} 
            disabled
          />
          <TextField 
            fullWidth 
            select 
            label="Role" 
            value={form.role} 
            onChange={(e) => setForm(prev => ({ ...prev, role: e.target.value }))}
            SelectProps={{ native: true }}
          >
            <option value="BUYER">Buyer</option>
            <option value="SELLER">Seller</option>
            <option value="ADMIN">Admin</option>
          </TextField>
        </Box>
      </Modal>

      <ExportModal open={exportModalOpen} onClose={() => setExportModalOpen(false)} type="users" />
    </Box>
  );
};

export default AdminUsersPage;