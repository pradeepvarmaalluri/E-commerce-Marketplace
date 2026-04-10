import React, { useState } from 'react';
import { Box, Typography, Paper, Grid, Link, CircularProgress } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { motion } from 'framer-motion';
import { orange } from '@mui/material/colors';
import { IconButton, InputAdornment } from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';

import Button from '../../components/ui/Button';
import TextField from '../../components/ui/TextField';
import Modal from '../../components/ui/Modal';
import OTPInput from '../../components/ui/OTPInput';
import { registerUser, verifyOtp, resendOtp } from '../../store/slices/authSlice';
import { showSnackbar } from '../../store/slices/uiSlice';

const validationSchema = Yup.object({
  name: Yup.string().min(2).max(50).required('Name is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  password: Yup.string().min(6).required('Password is required'),
});

const RegisterPage = () => {
  const dispatch = useDispatch();
  const { isLoading } = useSelector((s) => s.auth);
  const [otpOpen, setOtpOpen] = useState(false);
  const [emailForOtp, setEmailForOtp] = useState('');
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);

const handleTogglePassword = () => setShowPassword(!showPassword);


  const formik = useFormik({
    initialValues: { name: '', email: '', password: '' },
    validationSchema,
    onSubmit: async (values) => {
      try {
        await dispatch(registerUser(values)).unwrap();
        setEmailForOtp(values.email);
        setOtpOpen(true);
        dispatch(showSnackbar({ message: 'Registered. Check email for OTP.', severity: 'success' }));
      } catch (e) {
        dispatch(showSnackbar({ message: String(e), severity: 'error' }));
      }
    },
  });

  const handleVerify = async () => {
    try {
      await dispatch(verifyOtp({ email: emailForOtp, otp })).unwrap();
      setOtpOpen(false);
      dispatch(showSnackbar({ message: 'Email verified. You can login now.', severity: 'success' }));
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const handleResend = async () => {
    try {
      await dispatch(resendOtp({ email: emailForOtp })).unwrap();
      dispatch(showSnackbar({ message: 'OTP resent.', severity: 'info' }));
      setCooldown(30);
      const timer = setInterval(() => {
        setCooldown((c) => {
          if (c <= 1) {
            clearInterval(timer);
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    } catch (e) {
      dispatch(showSnackbar({ message: String(e), severity: 'error' }));
    }
  };

  const autofillStyles = {
    backgroundColor: '#fff',
    '& input:-webkit-autofill': {
      WebkitBoxShadow: '0 0 0 1000px white inset',
      WebkitTextFillColor: '#000',
    },
  };

  const fixedHeightInput = {
    '& .MuiInputBase-input': {
       height: 40,
      display: 'flex',
    alignItems: 'center', // ensures vertical centering
      boxSizing: 'border-box',
      padding: '0 14px', // keep padding to center text nicely
    },
    ...autofillStyles,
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
        {/* Left Section - Image */}
        <motion.Box
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#fff',
            p: { xs: 4, md: 0 },
          }}
        >
          <Box
            component="img"
            src="/images/L1.png"
            alt="E-commerce"
            sx={{
              width: { xs: 160, md: '80%' },
              height: { xs: 160, md: 'auto' },
              objectFit: 'cover',
              ml: { xs: 0, md: 6 },
            }}
          />
        </motion.Box>

        {/* Right Section - Form */}
        <motion.Box
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          sx={{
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
              ml: { md: 20 },
            }}
          >
            <Box mb={3} textAlign="center">
              <Typography variant="h4" fontWeight="bold" gutterBottom>
                Create your account
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Join as a buyer. Want to sell? Use Seller Registration from navbar.
              </Typography>
            </Box>

            <Box component="form" onSubmit={formik.handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    id="name"
                    size="small"
                    variant="outlined"
                    name="name"
                    label="Full Name"
                    value={formik.values.name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.name && Boolean(formik.errors.name)}
                    helperText={formik.touched.name && formik.errors.name}
                    sx={fixedHeightInput}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    id="email"
                    size="small"
                    name="email"
                    variant="outlined"
                    label="Email Address"
                    type="email"
                    value={formik.values.email}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.email && Boolean(formik.errors.email)}
                    helperText={formik.touched.email && formik.errors.email}
                    sx={fixedHeightInput}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12}>
  <TextField
    fullWidth
    id="password"
    size="small"
    name="password"
    variant="outlined"
    label="Password"
    type={showPassword ? 'text' : 'password'}
    value={formik.values.password}
    onChange={formik.handleChange}
    onBlur={formik.handleBlur}
    error={formik.touched.password && Boolean(formik.errors.password)}
    helperText={formik.touched.password && formik.errors.password}
    sx={fixedHeightInput}
    InputLabelProps={{ shrink: true }}
    InputProps={{
      endAdornment: (
        <InputAdornment position="end">
          <IconButton
            aria-label="toggle password visibility"
            onClick={handleTogglePassword}
            edge="end"
          >
            {showPassword ? <VisibilityOff /> : <Visibility />}
          </IconButton>
        </InputAdornment>
      ),
    }}
  />
</Grid>

                <Grid item xs={12}>
                  <Button
                    type="submit"
                    fullWidth
                    disabled={isLoading}
                    sx={{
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
                    {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Register'}
                  </Button>
                </Grid>
              </Grid>
            </Box>

            <Box mt={3} textAlign="center">
              <Typography variant="body2" color="text.secondary">
                Already have an account?{' '}
                <Link component={RouterLink} to="/login" sx={{ color: orange[600] }}>
                  Login
                </Link>
              </Typography>
            </Box>
          </Box>
        </motion.Box>
      </Paper>

      {/* OTP Modal */}
      <Modal
        open={otpOpen}
        onClose={() => setOtpOpen(false)}
        title="Verify your email"
        actions={
          <>
            <Button
              variant="outlined"
              onClick={handleResend}
              disabled={cooldown > 0}
              sx={{
                borderColor: orange[600],
                color: orange[600],
                '&:hover': {
                  backgroundColor: orange[50],
                  borderColor: orange[700],
                },
              }}
            >
              {cooldown ? `Resend in ${cooldown}s` : 'Resend OTP'}
            </Button>
            <Button onClick={handleVerify}>Verify</Button>
          </>
        }
      >
        <Typography variant="body2" color="text.secondary" mb={2}>
          Enter the one-time password sent to {emailForOtp}
        </Typography>
        <OTPInput length={6} value={otp} onChange={setOtp} />
        <Typography variant="caption" color="text.secondary" mt={1} display="block">
          {cooldown ? `Resend available in ${cooldown}s` : 'You can request a new OTP.'}
        </Typography>
      </Modal>
    </Box>
  );
};

export default RegisterPage;
