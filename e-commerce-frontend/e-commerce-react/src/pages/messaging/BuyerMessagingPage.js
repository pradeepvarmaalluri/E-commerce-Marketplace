import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import MessagingPage from '../../components/messaging/MessagingPage';

const BuyerMessagingPage = () => {
  return (
    <Box sx={{ height: '100vh', overflow: 'hidden' }}>
      <MessagingPage />
    </Box>
  );
};

export default BuyerMessagingPage;
