import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Box,
  Paper,
  Typography,
  TextField,
  FormControlLabel,
  Checkbox,
  Link,
  Alert,
  CircularProgress,
} from '@mui/material';
import { AdminPanelSettings, Store, Person } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { loginUser } from '../../store/slices/authSlice';
import { showSnackbar } from '../../store/slices/uiSlice';
import Button from '../../components/ui/Button';
import { orange } from '@mui/material/colors'; // ✅ Import orange color
import { IconButton, InputAdornment } from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';


const validationSchema = Yup.object({
  email: Yup.string().email('Invalid email address').required('Email is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
});

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((state) => state.auth);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);


  const formik = useFormik({
    initialValues: { email: '', password: '' },
    validationSchema,
    onSubmit: async (values) => {
      try {
        const result = await dispatch(loginUser(values)).unwrap();
        dispatch(showSnackbar({ message: 'Login successful', severity: 'success' }));
        const role = result?.user?.role;
        if (role === 'ADMIN') navigate('/admin/dashboard');
        else if (role === 'SELLER') navigate('/seller/dashboard');
        else navigate('/');
      } catch (error) {
        dispatch(showSnackbar({ message: String(error), severity: 'error' }));
      }
    },
  });

  const autofillStyles = {
    backgroundColor: '#fff',
    '& input:-webkit-autofill': {
      WebkitBoxShadow: '0 0 0 1000px white inset',
      WebkitTextFillColor: '#000',
    },
    '& input:-webkit-autofill:hover': {
      WebkitBoxShadow: '0 0 0 1000px white inset',
      WebkitTextFillColor: '#000',
    },
    '& input:-webkit-autofill:focus': {
      WebkitBoxShadow: '0 0 0 1000px white inset',
      WebkitTextFillColor: '#000',
    },
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        alignItems: 'stretch',
        justifyContent: 'center',
        backgroundColor: '#fff',
        m: 0,
        p: 0,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          width: '100%',
          height: '100vh',
          overflow: 'hidden',
          borderRadius: 0,
          backgroundColor: '#fff',
        }}
      >
        {/* Left Section */}
        <motion.Box
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            backgroundColor: '#fff',
            color: '#000',
            p: { xs: 4, md: 0 },
          }}
        >
          <Box
            component="img"
            src="/images/e2.png"
            alt="E-commerce"
            sx={{
              width: { xs: 160, md: '80%' },
              height: { xs: 160, md: 'auto' },
              objectFit: 'cover',
              ml: { xs: 0, md: 14 },
            }}
          />
        </motion.Box>

        {/* Right Section */}
        <motion.Box
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          sx={{
            backgroundColor: '#fff',
            display: 'flex',
            flexDirection: 'column',
            alignItems: { xs: 'center', md: 'flex-end' },
            justifyContent: 'center',
            px: { xs: 4, md: 4 },
            py: 6,
          }}
        >
          <Box
            sx={{
              width: '100%',
              maxWidth: 320,
              mt: { xs: 0, md: 6 },
              ml: { md: 14 },
            }}
          >
            <Box mb={3} textAlign="center">
              <Typography variant="h4" fontWeight="bold" gutterBottom>
                Welcome Back
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Sign in to your account to continue
              </Typography>
            </Box>

            

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <form onSubmit={formik.handleSubmit}>
              <TextField
                fullWidth
                id="email"
                name="email"
                label="Email Address"
                type="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
                size="small"
                sx={{ mb: 2, ...autofillStyles }}
                InputLabelProps={{ shrink: true }}
              />

              <TextField
  fullWidth
  id="password"
  name="password"
  label="Password"
  type={showPassword ? 'text' : 'password'}
  value={formik.values.password}
  onChange={formik.handleChange}
  onBlur={formik.handleBlur}
  error={formik.touched.password && Boolean(formik.errors.password)}
  helperText={formik.touched.password && formik.errors.password}
  size="small"
  sx={{ mb: 2, ...autofillStyles }}
  InputLabelProps={{ shrink: true }}
  InputProps={{
    endAdornment: (
      <InputAdornment position="end">
        <IconButton
          aria-label="toggle password visibility"
          onClick={() => setShowPassword((prev) => !prev)}
          edge="end"
        >
          {showPassword ? <VisibilityOff /> : <Visibility />}
        </IconButton>
      </InputAdornment>
    ),
  }}
/>


              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      sx={{
                        color: orange[600],
                        '&.Mui-checked': {
                          color: orange[600],
                        },
                      }}
                    />
                  }
                  label="Remember me"
                />
                <Link
                  component={RouterLink}
                  to="/forgot-password"
                  variant="body2"
                  sx={{ color: orange[600] }}
                >
                  Forgot password?
                </Link>
              </Box>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={isLoading}
                size="small"
                sx={{
                  mb: 2,
                  backgroundColor: orange[600],
                  color: '#fff',
                  '&:hover': {
                    backgroundColor: orange[700],
                  },
                  '&:disabled': {
                    backgroundColor: orange[200],
                    color: '#fff',
                  },
                }}
              >
                {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
              </Button>

              <Box textAlign="center">
                <Typography variant="body2" color="text.secondary">
                  Don't have an account?{' '}
                  <Link component={RouterLink} to="/register" sx={{ color: orange[600] }}>
                    Sign up here
                  </Link>
                </Typography>
                <Typography variant="body2" color="text.secondary" mt={1}>
                  Want to sell?{' '}
                  <Link component={RouterLink} to="/register/seller" sx={{ color: orange[600] }}>
                    Register as Seller
                  </Link>
                </Typography>
              </Box>
            </form>
          </Box>
        </motion.Box>
      </Paper>
    </Box>
  );
};

export default LoginPage;
