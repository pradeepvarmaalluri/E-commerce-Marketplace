import React, { useState } from 'react';
import {
  Fab,
  Badge,
  Tooltip,
  Dialog,
  DialogTitle,
  IconButton,
  Box,
  Button
} from '@mui/material';
import {
  Chat as ChatIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { useMessaging } from '../../contexts/MessagingContext';
import MessagingPage from './MessagingPage';

const MessagingButton = ({ 
  sellerId, 
  buyerId, 
  orderId, 
  productId,
  variant = 'fab',
  size = 'large',
  sx = {}
}) => {
  const { unreadCount, startNewConversation } = useMessaging();
  const [open, setOpen] = useState(false);

  const handleOpen = async () => {
    setOpen(true);
    
    // If we have specific IDs, start a new conversation
    if (sellerId) {
      try {
        await startNewConversation(sellerId, 'SELLER', productId, orderId);
      } catch (error) {
        console.error('Error starting conversation:', error);
      }
    } else if (buyerId) {
      try {
        await startNewConversation(buyerId, 'BUYER', productId, orderId);
      } catch (error) {
        console.error('Error starting conversation:', error);
      }
    }
  };

  const handleClose = () => {
    setOpen(false);
  };

  const getTooltipText = () => {
    if (sellerId) return 'Message Seller';
    if (buyerId) return 'Message Buyer';
    return 'Open Messages';
  };

  if (variant === 'fab') {
    return (
      <>
        <Tooltip title={getTooltipText()}>
          <Fab
            color="primary"
            size={size}
            onClick={handleOpen}
            sx={{
              position: 'fixed',
              bottom: 16,
              right: 16,
              zIndex: 1000,
              ...sx
            }}
          >
            <Badge badgeContent={unreadCount} color="error" max={99}>
              <ChatIcon />
            </Badge>
          </Fab>
        </Tooltip>

        <Dialog
          open={open}
          onClose={handleClose}
          maxWidth="lg"
          fullWidth
          fullScreen={false}
          PaperProps={{
            sx: {
              height: '90vh',
              maxHeight: '90vh',
              margin: 2,
            }
          }}
        >
          <DialogTitle sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            pb: 1
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ChatIcon />
              Messages
              {unreadCount > 0 && (
                <Badge badgeContent={unreadCount} color="error" />
              )}
            </Box>
            <IconButton onClick={handleClose} size="small">
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          
          <Box sx={{ height: 'calc(100% - 64px)', overflow: 'hidden' }}>
            <MessagingPage />
          </Box>
        </Dialog>
      </>
    );
  }

  // For other variants, you can add more cases here
  if (variant === 'button') {
    return (
      <>
        <Button
          variant="outlined"
          startIcon={<ChatIcon />}
          onClick={handleOpen}
          sx={{
            ...sx
          }}
        >
          Message Seller
        </Button>

        <Dialog
          open={open}
          onClose={handleClose}
          maxWidth="lg"
          fullWidth
          fullScreen={false}
          PaperProps={{
            sx: {
              height: '90vh',
              maxHeight: '90vh',
              margin: 2,
            }
          }}
        >
          <DialogTitle sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            pb: 1
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <ChatIcon />
              Messages
              {unreadCount > 0 && (
                <Badge badgeContent={unreadCount} color="error" />
              )}
            </Box>
            <IconButton onClick={handleClose} size="small">
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          
          <Box sx={{ height: 'calc(100% - 64px)', overflow: 'hidden' }}>
            <MessagingPage />
          </Box>
        </Dialog>
      </>
    );
  }

  return null;
};

export default MessagingButton;
