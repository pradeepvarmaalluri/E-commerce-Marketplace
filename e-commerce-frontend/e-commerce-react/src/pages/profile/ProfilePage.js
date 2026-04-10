import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Container,
  Typography,
  Grid,
  TextField,
  CircularProgress,
  Avatar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Divider,
  Card,
  CardContent,
  CardHeader,
  IconButton,
  Menu,
  MenuItem as MuiMenuItem,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Badge,
} from '@mui/material';
import Button from '../../components/ui/Button';
import { 
  Logout as LogoutIcon, 
  Person as PersonIcon, 
  LocationOn as LocationIcon, 
  Info as InfoIcon,
  Settings as SettingsIcon,
  Edit as EditIcon,
  Lock as LockIcon,
  Email as EmailIcon,
  Home as HomeIcon,
  VpnKey as VpnKeyIcon,
  AccountCircle as AccountIcon,
} from '@mui/icons-material';
import { authAPI } from '../../services/api';
import { showSnackbar } from '../../store/slices/uiSlice';
import { setUser } from '../../store/slices/authSlice';
import { useNavigate } from 'react-router-dom';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth || {});
  const [form, setForm] = useState({ 
    name: user?.name || '', 
    email: user?.email || '', 
    phone: user?.phone || '',
    dateOfBirth: user?.dateOfBirth || '',
    gender: user?.gender || '',
    avatarUrl: user?.avatarUrl || '',
    about: user?.about || '',
    addressLine1: user?.addressLine1 || '',
    addressLine2: user?.addressLine2 || '',
    city: user?.city || '',
    state: user?.state || '',
    country: user?.country || '',
    postalCode: user?.postalCode || ''
  });
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState('profile');
  const [anchorEl, setAnchorEl] = useState(null);
  const isMenuOpen = Boolean(anchorEl);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await authAPI.getCurrentUser();
        const u = res.data || {};
        setForm({ 
          name: u.name || '', 
          email: u.email || '', 
          phone: u.phone || '',
          dateOfBirth: u.dateOfBirth || '',
          gender: u.gender || '',
          avatarUrl: u.avatarUrl || '',
          about: u.about || '',
          addressLine1: u.addressLine1 || '',
          addressLine2: u.addressLine2 || '',
          city: u.city || '',
          state: u.state || '',
          country: u.country || '',
          postalCode: u.postalCode || ''
        });
        dispatch(setUser({ ...u, role: user?.role }));
      } catch (_) {
        // silently fail
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const res = await authAPI.updateProfile({
        name: form.name,
        phone: form.phone,
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        avatarUrl: form.avatarUrl,
        about: form.about,
        addressLine1: form.addressLine1,
        addressLine2: form.addressLine2,
        city: form.city,
        state: form.state,
        country: form.country,
        postalCode: form.postalCode
      });
      const updated = res.data || {};
      dispatch(setUser({ ...updated, role: user?.role }));
      dispatch(showSnackbar({ message: 'Profile updated', severity: 'success' }));
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    dispatch(setUser(null));
    navigate('/login');
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleMenuClick = (section) => {
    setActiveSection(section);
    handleMenuClose();
  };

  // Helper function to format date for input
  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toISOString().split('T')[0];
    } catch (e) {
      return '';
    }
  };

  const ProfileSummary = () => (
    <Card elevation={0} sx={{ mb: 3, borderRadius: 2, border: '1px solid #e0e0e0' }}>
      <CardContent>
        <List disablePadding>
          <ListItem disablePadding sx={{ py: 1 }}>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <PersonIcon fontSize="small" color="primary" />
            </ListItemIcon>
            <ListItemText primary="Full Name" secondary={form.name || 'Not provided'} />
          </ListItem>
          <ListItem disablePadding sx={{ py: 1 }}>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <EmailIcon fontSize="small" color="primary" />
            </ListItemIcon>
            <ListItemText primary="Email" secondary={form.email || 'Not provided'} />
          </ListItem>
          <ListItem disablePadding sx={{ py: 1 }}>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <PersonIcon fontSize="small" color="primary" />
            </ListItemIcon>
            <ListItemText primary="Phone" secondary={form.phone || 'Not provided'} />
          </ListItem>
          <ListItem disablePadding sx={{ py: 1 }}>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <InfoIcon fontSize="small" color="primary" />
            </ListItemIcon>
            <ListItemText primary="Date of Birth" secondary={form.dateOfBirth || 'Not provided'} />
          </ListItem>
          <ListItem disablePadding sx={{ py: 1 }}>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <PersonIcon fontSize="small" color="primary" />
            </ListItemIcon>
            <ListItemText primary="Gender" secondary={form.gender || 'Not provided'} />
          </ListItem>
          <ListItem disablePadding sx={{ py: 1 }}>
            <ListItemIcon sx={{ minWidth: 36 }}>
              <HomeIcon fontSize="small" color="primary" />
            </ListItemIcon>
            <ListItemText 
              primary="Address" 
              secondary={
                form.addressLine1 || form.addressLine2 || form.city || form.state || form.country || form.postalCode
                  ? `${form.addressLine1}${form.addressLine2 ? ', ' + form.addressLine2 : ''}, ${form.city}, ${form.state}, ${form.country} - ${form.postalCode}`
                  : 'Not provided'
              } 
            />
          </ListItem>
        </List>
      </CardContent>
    </Card>
  );

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Hero Section */}
      <Card sx={{ mb: 4, borderRadius: 2, overflow: 'hidden' }}>
        <Box 
          sx={{ 
            background: 'linear-gradient(90deg, #fc8019, #fc8019)', 
            p: 3, 
            display: 'flex', 
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <Box display="flex" alignItems="center" gap={3}>
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              badgeContent={
                <IconButton 
                  size="small" 
                  sx={{ 
                    bgcolor: 'white', 
                    '&:hover': { bgcolor: '#f5f5f5' },
                    width: 32, 
                    height: 32 
                  }}
                >
                  <EditIcon fontSize="small" color="primary" />
                </IconButton>
              }
            >
              <Avatar 
                sx={{ 
                  width: 80, 
                  height: 80, 
                  bgcolor: 'white', 
                  color: 'orange', 
                  border: '3px solid white',
                  fontSize: '2rem'
                }}
              >
                {(form.name || 'U')[0].toUpperCase()}
              </Avatar>
            </Badge>
            <Box>
              <Typography variant="h4" fontWeight={700} color="white">
                {form.name || 'User Profile'}
              </Typography>
              <Typography variant="body1" color="rgba(255,255,255,0.9)">
                {form.email || 'email@example.com'}
              </Typography>
            </Box>
          </Box>
          <Box>
            <IconButton 
              onClick={handleMenuOpen}
              sx={{ 
                bgcolor: 'rgba(255,255,255,0.2)', 
                color: 'white',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }
              }}
            >
              <SettingsIcon fontSize="large" />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={isMenuOpen}
              onClose={handleMenuClose}
              PaperProps={{
                elevation: 3,
                sx: { 
                  mt: 1.5, 
                  minWidth: 200,
                  borderRadius: 2,
                  overflow: 'hidden'
                }
              }}
            >
              <MuiMenuItem onClick={() => handleMenuClick('profile')}>
                <ListItemIcon>
                  <AccountIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Edit Profile</ListItemText>
              </MuiMenuItem>
              <MuiMenuItem onClick={() => handleMenuClick('address')}>
                <ListItemIcon>
                  <HomeIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Address</ListItemText>
              </MuiMenuItem>
              <MuiMenuItem onClick={() => handleMenuClick('security')}>
                <ListItemIcon>
                  <LockIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Security</ListItemText>
              </MuiMenuItem>
              <MuiMenuItem onClick={() => handleMenuClick('email')}>
                <ListItemIcon>
                  <EmailIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Change Email</ListItemText>
              </MuiMenuItem>
              <Divider />
              <MuiMenuItem onClick={handleLogout}>
                <ListItemIcon>
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Logout</ListItemText>
              </MuiMenuItem>
            </Menu>
          </Box>
        </Box>
      </Card>

      <Grid container spacing={4}>
        <Grid item xs={12} md={5}>
          <ProfileSummary />
        </Grid>

        <Grid item xs={12} md={7}>
          {activeSection === 'profile' && (
            <Card elevation={0} sx={{ borderRadius: 2, border: '1px solid #e0e0e0' }}>
              <CardHeader 
                title="Profile Information" 
                titleTypographyProps={{ variant: 'h6' }}
                sx={{ pb: 1 }}
              />
              <CardContent>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Full Name"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      size="small"
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Phone Number"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      size="small"
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Date of Birth"
                      name="dateOfBirth"
                      type="date"
                      value={formatDateForInput(form.dateOfBirth)}
                      onChange={handleChange}
                      size="small"
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Gender</InputLabel>
                      <Select
                        name="gender"
                        value={form.gender}
                        onChange={handleChange}
                        label="Gender"
                      >
                        <MenuItem value="MALE">Male</MenuItem>
                        <MenuItem value="FEMALE">Female</MenuItem>
                        <MenuItem value="OTHER">Other</MenuItem>
                        <MenuItem value="PREFER_NOT_TO_SAY">Prefer not to say</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Avatar URL"
                      name="avatarUrl"
                      value={form.avatarUrl}
                      onChange={handleChange}
                      size="small"
                      placeholder="https://example.com/avatar.jpg"
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="About Me"
                      name="about"
                      value={form.about}
                      onChange={handleChange}
                      multiline
                      rows={3}
                      size="small"
                      placeholder="Tell us about yourself..."
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Box display="flex" justifyContent="flex-end" mt={2}>
                      <Button 
                        onClick={handleSave} 
                        disabled={loading} 
                        color="warning"
                        startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <EditIcon />}
                      >
                        {loading ? 'Saving...' : 'Save Changes'}
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          )}

          {activeSection === 'address' && (
            <Card elevation={0} sx={{ borderRadius: 2, border: '1px solid #e0e0e0' }}>
              <CardHeader 
                title="Address Information" 
                titleTypographyProps={{ variant: 'h6' }}
                sx={{ pb: 1 }}
              />
              <CardContent>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Address Line 1"
                      name="addressLine1"
                      value={form.addressLine1}
                      onChange={handleChange}
                      size="small"
                      placeholder="Street address, P.O. box, company name"
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Address Line 2"
                      name="addressLine2"
                      value={form.addressLine2}
                      onChange={handleChange}
                      size="small"
                      placeholder="Apartment, suite, unit, building, floor, etc."
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="City"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      size="small"
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="State/Province"
                      name="state"
                      value={form.state}
                      onChange={handleChange}
                      size="small"
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Country"
                      name="country"
                      value={form.country}
                      onChange={handleChange}
                      size="small"
                    />
                  </Grid>
                  
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Postal Code"
                      name="postalCode"
                      value={form.postalCode}
                      onChange={handleChange}
                      size="small"
                    />
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Box display="flex" justifyContent="flex-end" mt={2}>
                      <Button 
                        onClick={handleSave} 
                        disabled={loading} 
                        color="warning"
                        startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <EditIcon />}
                      >
                        {loading ? 'Saving...' : 'Save Changes'}
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          )}

          {activeSection === 'security' && (
            <Card elevation={0} sx={{ borderRadius: 2, border: '1px solid #e0e0e0' }}>
              <CardHeader 
                title="Security Settings" 
                titleTypographyProps={{ variant: 'h6' }}
                sx={{ pb: 1 }}
              />
              <CardContent>
                <ChangePasswordCard />
              </CardContent>
            </Card>
          )}

          {activeSection === 'email' && (
            <Card elevation={0} sx={{ borderRadius: 2, border: '1px solid #e0e0e0' }}>
              <CardHeader 
                title="Change Email" 
                titleTypographyProps={{ variant: 'h6' }}
                sx={{ pb: 1 }}
              />
              <CardContent>
                <EmailChangeCard currentEmail={form.email} />
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>
    </Container>
  );
};

const ChangePasswordCard = () => {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!form.newPassword || form.newPassword !== form.confirmPassword) {
      dispatch(showSnackbar({ message: 'Passwords do not match', severity: 'warning' }));
      return;
    }
    try {
      setLoading(true);
      await authAPI.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      dispatch(showSnackbar({ message: 'Password changed successfully', severity: 'success' }));
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <TextField
        fullWidth
        type="password"
        label="Current Password"
        name="currentPassword"
        value={form.currentPassword}
        onChange={handleChange}
        size="small"
        margin="normal"
      />
      <TextField
        fullWidth
        type="password"
        label="New Password"
        name="newPassword"
        value={form.newPassword}
        onChange={handleChange}
        size="small"
        margin="normal"
      />
      <TextField
        fullWidth
        type="password"
        label="Confirm Password"
        name="confirmPassword"
        value={form.confirmPassword}
        onChange={handleChange}
        size="small"
        margin="normal"
      />
      <Box display="flex" justifyContent="flex-end" mt={2}>
        <Button 
          onClick={handleSubmit} 
          disabled={loading} 
          color="warning"
          startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <VpnKeyIcon />}
        >
          {loading ? 'Updating...' : 'Update Password'}
        </Button>
      </Box>
    </Box>
  );
};

const EmailChangeCard = ({ currentEmail }) => {
  const [requestForm, setRequestForm] = useState({ newEmail: '' });
  const [confirmForm, setConfirmForm] = useState({ newEmail: '', otp: '' });
  const [loadingReq, setLoadingReq] = useState(false);
  const [loadingConfirm, setLoadingConfirm] = useState(false);
  const dispatch = useDispatch();

  const handleReq = async () => {
    if (!requestForm.newEmail) {
      dispatch(showSnackbar({ message: 'Enter new email', severity: 'warning' }));
      return;
    }
    try {
      setLoadingReq(true);
      await authAPI.requestEmailChange({ newEmail: requestForm.newEmail });
      dispatch(showSnackbar({ message: 'OTP sent to new email', severity: 'info' }));
      setConfirmForm({ newEmail: requestForm.newEmail, otp: '' });
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    } finally {
      setLoadingReq(false);
    }
  };

  const handleConfirm = async () => {
    if (!confirmForm.newEmail || !confirmForm.otp) {
      dispatch(showSnackbar({ message: 'Enter email and OTP', severity: 'warning' }));
      return;
    }
    try {
      setLoadingConfirm(true);
      await authAPI.confirmEmailChange({ newEmail: confirmForm.newEmail, otp: confirmForm.otp });
      dispatch(showSnackbar({ message: 'Email updated successfully', severity: 'success' }));
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    } finally {
      setLoadingConfirm(false);
    }
  };

  return (
    <Box>
      <Typography variant="body2" color="text.secondary" mb={2}>
        Current Email: <strong>{currentEmail}</strong>
      </Typography>
      <TextField
        fullWidth
        label="New Email"
        value={requestForm.newEmail}
        onChange={(e) => setRequestForm({ newEmail: e.target.value })}
        size="small"
        margin="normal"
      />
      <TextField
        fullWidth
        label="Enter OTP"
        value={confirmForm.otp}
        onChange={(e) => setConfirmForm((f) => ({ ...f, otp: e.target.value }))}
        size="small"
        margin="normal"
      />
      <Box display="flex" gap={2} mt={2}>
        <Button
          fullWidth
          variant="outlined"
          onClick={handleReq}
          disabled={loadingReq}
          color="warning"
        >
          {loadingReq ? <CircularProgress size={18} color="inherit" /> : 'Send OTP'}
        </Button>
        <Button
          fullWidth
          onClick={handleConfirm}
          disabled={loadingConfirm}
          color="warning"
        >
          {loadingConfirm ? <CircularProgress size={18} color="inherit" /> : 'Confirm Email'}
        </Button>
      </Box>
    </Box>
  );
};

export default ProfilePage;