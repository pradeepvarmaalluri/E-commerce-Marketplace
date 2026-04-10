import React, { useState } from 'react';
import { Box, Paper, Typography, Grid, Link } from '@mui/material';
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
import { registerSeller, verifyOtp, resendOtp } from '../../store/slices/authSlice';
import { showSnackbar } from '../../store/slices/uiSlice';

const validationSchema = Yup.object({
  name: Yup.string().min(2).max(50).required('Name is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  password: Yup.string().min(6).required('Password is required'),
  businessName: Yup.string().min(2).required('Business name is required'),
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

const SellerRegistrationPage = () => {
  const dispatch = useDispatch();
  const { isLoading } = useSelector((s) => s.auth);
  const [otpOpen, setOtpOpen] = useState(false);
  const [emailForOtp, setEmailForOtp] = useState('');
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const handleTogglePassword = () => setShowPassword(!showPassword);

  const formik = useFormik({
    initialValues: { name: '', email: '', password: '', businessName: '' },
    validationSchema,
    onSubmit: async (values) => {
      try {
        await dispatch(registerSeller(values)).unwrap();
        setEmailForOtp(values.email);
        setOtpOpen(true);
        dispatch(showSnackbar({ message: 'Seller registered. Check email for OTP.', severity: 'success' }));
      } catch (e) {
        dispatch(showSnackbar({ message: String(e), severity: 'error' }));
      }
    },
  });

  const handleVerify = async () => {
    try {
      await dispatch(verifyOtp({ email: emailForOtp, otp })).unwrap();
      setOtpOpen(false);
      dispatch(showSnackbar({ message: 'Email verified. Await admin approval to sell.', severity: 'success' }));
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

  const textFieldInputHeight = {
    ...autofillStyles,
    '& .MuiInputBase-input': {
      height: 40,
      boxSizing: 'border-box',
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
        {/* Left Side - Image */}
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
            src="/images/sr1.png"
            alt="E-commerce"
            sx={{
              width: { xs: 160, md: '80%' },
              height: { xs: 160, md: 'auto' },
              objectFit: 'cover',
              ml: { xs: 0, md: 14 },
            }}
          />
        </motion.Box>

        {/* Right Side - Seller Registration Form */}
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
          <Box sx={{ width: '100%', maxWidth: 320, mt: { xs: 0, md: 6 }, ml: { md: 16 } }}>
            <Typography variant="h4" fontWeight="bold" gutterBottom textAlign={{ xs: 'center', md: 'right' }}>
              Seller Registration
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3} textAlign={{ xs: 'center', md: 'right' }}>
              Create a seller account. After verification, an admin must approve your seller profile.
            </Typography>

            <Box component="form" onSubmit={formik.handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    id="businessName"
                    name="businessName"
                    label="Business Name"
                    value={formik.values.businessName}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.businessName && Boolean(formik.errors.businessName)}
                    helperText={formik.touched.businessName && formik.errors.businessName}
                    size="small"
                    sx={textFieldInputHeight}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    id="name"
                    name="name"
                    label="Full Name"
                    value={formik.values.name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.name && Boolean(formik.errors.name)}
                    helperText={formik.touched.name && formik.errors.name}
                    size="small"
                    sx={textFieldInputHeight}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12}>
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
                    sx={textFieldInputHeight}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12}>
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
                    sx={textFieldInputHeight}
                    InputLabelProps={{ shrink: true }}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton aria-label="toggle password visibility" onClick={handleTogglePassword} edge="end">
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
                    size="small"
                    sx={{
                      mb: 2,
                      backgroundColor: orange[600],
                      color: '#fff',
                      '&:hover': { backgroundColor: orange[700] },
                      '&:disabled': { backgroundColor: orange[200], color: '#fff' },
                    }}
                  >
                    {isLoading ? 'Registering...' : 'Register as Seller'}
                  </Button>
                </Grid>
              </Grid>
            </Box>

            {/* 🔽 Added Login Link Here */}
            <Box mt={3} textAlign="center">
              <Typography variant="body2" color="text.secondary">
                Already have an account?{' '}
                <Link component={RouterLink} to="/login" sx={{ color: orange[600] }}>
                  Login
                </Link>
              </Typography>
            </Box>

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
                    sx={{ color: orange[600], borderColor: orange[600], '&:hover': { borderColor: orange[700] } }}
                  >
                    Resend OTP
                  </Button>
                  <Button
                    onClick={handleVerify}
                    sx={{ backgroundColor: orange[600], color: '#fff', '&:hover': { backgroundColor: orange[700] } }}
                  >
                    Verify
                  </Button>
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
        </motion.Box>
      </Paper>
    </Box>
  );
};

export default SellerRegistrationPage;
