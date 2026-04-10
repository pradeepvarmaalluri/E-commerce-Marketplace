import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import MessagingPage from '../../components/messaging/MessagingPage';

const SellerMessagingPage = () => {
  return (
    <Box sx={{ height: '100vh', overflow: 'hidden' }}>
      <MessagingPage />
    </Box>
  );
};

export default SellerMessagingPage;
