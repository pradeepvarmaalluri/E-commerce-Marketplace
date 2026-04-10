import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  useMediaQuery,
  useTheme,
  Fab,
  Drawer,
  IconButton,
  AppBar,
  Toolbar
} from '@mui/material';
import {
  Chat as ChatIcon,
  Close as CloseIcon,
  Menu as MenuIcon
} from '@mui/icons-material';
import ChatList from './ChatList';
import ChatWindow from './ChatWindow';
import { useMessaging } from '../../contexts/MessagingContext';

const MessagingPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { currentConversation, selectConversation, clearCurrentConversation } = useMessaging();
  
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (currentConversation) {
      setSelectedConversation(currentConversation);
    }
  }, [currentConversation]);

  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation);
    selectConversation(conversation.partnerId);
    
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  const handleBack = () => {
    setSelectedConversation(null);
    clearCurrentConversation();
  };

  const handleSendMessage = (message) => {
    // Message is automatically added to the context
    // Additional logic can be added here if needed
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const drawer = (
    <Box sx={{ height: '100%' }}>
      <ChatList 
        onSelectConversation={handleSelectConversation}
        selectedConversationId={selectedConversation?.partnerId}
      />
    </Box>
  );

  if (isMobile) {
    return (
      <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Mobile App Bar */}
        <AppBar position="static" color="default" elevation={1}>
          <Toolbar>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" noWrap component="div">
              Messages
            </Typography>
          </Toolbar>
        </AppBar>

        {/* Mobile Drawer */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true, // Better open performance on mobile.
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { 
              boxSizing: 'border-box', 
              width: '100%',
              height: '100%'
            },
          }}
        >
          {drawer}
        </Drawer>

        {/* Mobile Content */}
        <Box sx={{ flex: 1, overflow: 'hidden' }}>
          {selectedConversation ? (
            <ChatWindow
              conversation={selectedConversation}
              onBack={handleBack}
              onSendMessage={handleSendMessage}
            />
          ) : (
            <Box 
              display="flex" 
              flexDirection="column" 
              alignItems="center" 
              justifyContent="center" 
              height="100%" 
              p={3}
              textAlign="center"
            >
              <ChatIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Select a conversation
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tap the menu button to view your conversations
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    );
  }

  // Desktop Layout
  return (
    <Box sx={{ height: '100vh', display: 'flex' }}>
      {/* Desktop Sidebar */}
      <Paper 
        elevation={1} 
        sx={{ 
          width: 350, 
          height: '100%', 
          borderRight: '1px solid #e0e0e0',
          display: { xs: 'none', md: 'block' }
        }}
      >
        <ChatList 
          onSelectConversation={handleSelectConversation}
          selectedConversationId={selectedConversation?.partnerId}
        />
      </Paper>

      {/* Desktop Main Content */}
      <Box sx={{ flex: 1, height: '100%' }}>
        {selectedConversation ? (
          <ChatWindow
            conversation={selectedConversation}
            onBack={handleBack}
            onSendMessage={handleSendMessage}
          />
        ) : (
          <Box 
            display="flex" 
            flexDirection="column" 
            alignItems="center" 
            justifyContent="center" 
            height="100%" 
            p={3}
            textAlign="center"
            sx={{ backgroundColor: '#f8f9fa' }}
          >
            <ChatIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h4" color="text.secondary" gutterBottom>
              Welcome to Messages
            </Typography>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Select a conversation to start messaging
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Choose a conversation from the sidebar to view and send messages
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default MessagingPage;
