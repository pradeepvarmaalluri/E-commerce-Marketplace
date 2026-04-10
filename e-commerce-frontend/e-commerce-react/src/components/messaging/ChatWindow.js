import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  IconButton,
  Avatar,
  List,
  ListItem,
  ListItemText,
  Divider,
  CircularProgress,
  Alert,
  Chip,
  Tooltip,
  Badge
} from '@mui/material';
import {
  Send as SendIcon,
  ArrowBack as ArrowBackIcon,
  Person as PersonIcon,
  Store as StoreIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';
import { useMessaging } from '../../contexts/MessagingContext';
import { useSelector } from 'react-redux';

const ChatWindow = ({ conversation, onBack, onSendMessage }) => {
  const { messages, loading, error, sendMessage, sendBuyerToSellerMessage, sendSellerToBuyerMessage } = useMessaging();
  const { user } = useSelector((state) => state.auth);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  const scrollToBottom = () => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  };

  const isNearBottom = () => {
    if (!messagesContainerRef.current) return true;
    const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
    return scrollHeight - scrollTop - clientHeight < 100; // Within 100px of bottom
  };

  const handleScroll = () => {
    setShouldAutoScroll(isNearBottom());
  };

  // Track previous message count to detect new messages
  const prevMessageCountRef = useRef(0);

  useEffect(() => {
    // Only scroll if there are new messages (count increased) AND user is near bottom
    if (messages.length > prevMessageCountRef.current && shouldAutoScroll) {
      // Use setTimeout to ensure DOM is updated
      setTimeout(() => {
        scrollToBottom();
      }, 100);
    }
    prevMessageCountRef.current = messages.length;
  }, [messages.length, shouldAutoScroll]);

  // Add scroll event listener
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, []);

  // Reset auto-scroll when conversation changes
  useEffect(() => {
    setShouldAutoScroll(true);
  }, [conversation?.partnerId]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || sending) return;

    const messageContent = newMessage.trim();
    setNewMessage('');
    setSending(true);

    try {
      let response;
      
      // Determine if this is a buyer-seller conversation
      if (user.role === 'BUYER' && conversation.partnerRole === 'SELLER') {
        response = await sendBuyerToSellerMessage(conversation.partnerId, messageContent);
      } else if (user.role === 'SELLER' && conversation.partnerRole === 'BUYER') {
        response = await sendSellerToBuyerMessage(conversation.partnerId, messageContent);
      } else {
        response = await sendMessage(conversation.partnerId, messageContent);
      }

      if (onSendMessage) {
        onSendMessage(response);
      }

      // Always scroll to bottom when sending a message
      setShouldAutoScroll(true);
      setTimeout(() => {
        scrollToBottom();
      }, 100);
    } catch (error) {
      console.error('Error sending message:', error);
      // Revert the message input
      setNewMessage(messageContent);
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const formatMessageTime = (timestamp) => {
    const messageTime = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = (now - messageTime) / (1000 * 60);
    
    if (diffInMinutes < 1) {
      return 'Just now';
    } else if (diffInMinutes < 60) {
      return `${Math.floor(diffInMinutes)}m ago`;
    } else if (diffInMinutes < 1440) { // 24 hours
      return messageTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return messageTime.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
  };

  const getPartnerIcon = (role) => {
    return role === 'SELLER' ? <StoreIcon /> : <PersonIcon />;
  };

  const getPartnerColor = (role) => {
    return role === 'SELLER' ? 'primary' : 'secondary';
  };

  if (!conversation) {
    return (
      <Box 
        display="flex" 
        flexDirection="column" 
        alignItems="center" 
        justifyContent="center" 
        height="100%" 
        p={3}
        textAlign="center"
      >
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Select a conversation to start messaging
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Choose a conversation from the list to view and send messages
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {/* Header */}
      <Paper 
        elevation={1} 
        sx={{ 
          p: 2, 
          borderBottom: '1px solid #e0e0e0',
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}
      >
        <IconButton onClick={onBack} size="small">
          <ArrowBackIcon />
        </IconButton>
        
        <Avatar
          sx={{
            bgcolor: getPartnerColor(conversation.partnerRole) + '.main',
            width: 40,
            height: 40,
          }}
        >
          {getPartnerIcon(conversation.partnerRole)}
        </Avatar>
        
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {conversation.partnerName}
            <Chip
              label={conversation.partnerRole}
              size="small"
              variant="outlined"
              color={getPartnerColor(conversation.partnerRole)}
              sx={{ fontSize: '0.7rem', height: 20 }}
            />
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {conversation.partnerRole === 'SELLER' ? 'Seller' : 'Buyer'}
          </Typography>
        </Box>
      </Paper>

      {/* Messages */}
      <Box 
        ref={messagesContainerRef}
        sx={{ 
          flex: '0 1 auto', 
          overflowY: 'auto', 
          p: 2,
          backgroundColor: '#f8f9fa',
          overscrollBehavior: 'contain',
          WebkitOverflowScrolling: 'touch',
          minHeight: 0,
          pb: '72px',
          maxHeight: 'calc(100vh - 240px)'
        }}
      >
        {loading && messages.length === 0 ? (
          <Box display="flex" justifyContent="center" p={2}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : messages.length === 0 ? (
          <Box 
            display="flex" 
            flexDirection="column" 
            alignItems="center" 
            justifyContent="center" 
            height="100%" 
            textAlign="center"
          >
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No messages yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Start the conversation by sending a message
            </Typography>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {messages.map((message, index) => {
              const isOwnMessage = message.senderId === user.id;
              const showAvatar = index === 0 || messages[index - 1].senderId !== message.senderId;
              const showTime = index === messages.length - 1 || 
                new Date(message.timestamp).getTime() - new Date(messages[index + 1].timestamp).getTime() > 300000; // 5 minutes

              return (
                <React.Fragment key={message.id}>
                  <ListItem
                    sx={{
                      display: 'flex',
                      flexDirection: isOwnMessage ? 'row-reverse' : 'row',
                      alignItems: 'flex-start',
                      px: 0,
                      py: 0.5,
                    }}
                  >
                    {!isOwnMessage && showAvatar && (
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          mr: 1,
                          mt: 0.5,
                          bgcolor: getPartnerColor(conversation.partnerRole) + '.main',
                        }}
                      >
                        {getPartnerIcon(conversation.partnerRole)}
                      </Avatar>
                    )}
                    
                    {!isOwnMessage && !showAvatar && (
                      <Box sx={{ width: 40 }} />
                    )}

                    <Box
                      sx={{
                        maxWidth: '70%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: isOwnMessage ? 'flex-end' : 'flex-start',
                      }}
                    >
                      <Paper
                        elevation={1}
                        sx={{
                          p: 1.5,
                          backgroundColor: isOwnMessage ? 'primary.main' : 'white',
                          color: isOwnMessage ? 'white' : 'text.primary',
                          borderRadius: isOwnMessage ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                          border: isOwnMessage ? 'none' : '1px solid #e0e0e0',
                        }}
                      >
                        <Typography variant="body1" sx={{ wordBreak: 'break-word' }}>
                          {message.messageContent}
                        </Typography>
                      </Paper>
                      
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5,
                          mt: 0.5,
                          px: 1,
                        }}
                      >
                        <Typography variant="caption" color="text.secondary">
                          {formatMessageTime(message.timestamp)}
                        </Typography>
                        
                        {isOwnMessage && (
                          <Tooltip title={message.isRead ? 'Read' : 'Sent'}>
                            <CheckCircleIcon 
                              sx={{ 
                                fontSize: 16, 
                                color: message.isRead ? 'primary.main' : 'text.secondary' 
                              }} 
                            />
                          </Tooltip>
                        )}
                      </Box>
                    </Box>
                  </ListItem>
                  
                  {showTime && (
                    <Box sx={{ textAlign: 'center', py: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(message.timestamp).toLocaleDateString([], { 
                          month: 'long', 
                          day: 'numeric',
                          year: new Date(message.timestamp).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
                        })}
                      </Typography>
                    </Box>
                  )}
                </React.Fragment>
              );
            })}
            <div ref={messagesEndRef} />
          </List>
        )}
      </Box>

      {/* Message Input */}
      <Paper 
        elevation={2} 
        sx={{ 
          p: 2, 
          borderTop: '1px solid #e0e0e0',
          backgroundColor: 'white',
          position: 'sticky',
          bottom: 0,
          zIndex: 1
        }}
      >
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
          <TextField
            fullWidth
            multiline
            maxRows={2}
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={sending}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '16px',
                backgroundColor: '#f8f9fa',
                padding: '6px 12px'
              },
              '& .MuiInputBase-input': {
                padding: '6px 0'
              }
            }}
          />
          <IconButton
            color="primary"
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || sending}
            sx={{
              backgroundColor: 'primary.main',
              color: 'white',
              '&:hover': {
                backgroundColor: 'primary.dark',
              },
              '&:disabled': {
                backgroundColor: 'grey.300',
                color: 'grey.500',
              },
            }}
          >
            {sending ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
          </IconButton>
        </Box>
      </Paper>
    </Box>
  );
};

export default ChatWindow;
