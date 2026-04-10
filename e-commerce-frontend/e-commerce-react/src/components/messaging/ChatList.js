import React, { useState, useEffect } from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  Badge,
  Chip,
  TextField,
  InputAdornment,
  Paper,
  Divider,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  Search as SearchIcon,
  Chat as ChatIcon,
  Person as PersonIcon,
  Store as StoreIcon
} from '@mui/icons-material';
import { useMessaging } from '../../contexts/MessagingContext';
import { useSelector } from 'react-redux';

const ChatList = ({ onSelectConversation, selectedConversationId }) => {
  const { conversations, loading, error, unreadCount } = useMessaging();
  const { user } = useSelector((state) => state.auth);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredConversations, setFilteredConversations] = useState([]);

  useEffect(() => {
    if (conversations) {
      const filtered = conversations.filter(conv => 
        conv.partnerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        conv.lastMessage?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredConversations(filtered);
    }
  }, [conversations, searchTerm]);

  const formatLastMessageTime = (timestamp) => {
    if (!timestamp) return '';
    
    const now = new Date();
    const messageTime = new Date(timestamp);
    const diffInHours = (now - messageTime) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return messageTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 168) { // 7 days
      return messageTime.toLocaleDateString([], { weekday: 'short' });
    } else {
      return messageTime.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const truncateMessage = (message, maxLength = 50) => {
    if (!message) return 'No messages yet';
    return message.length > maxLength ? `${message.substring(0, maxLength)}...` : message;
  };

  const getPartnerIcon = (partnerRole) => {
    return partnerRole === 'SELLER' ? <StoreIcon /> : <PersonIcon />;
  };

  const getPartnerColor = (partnerRole) => {
    return partnerRole === 'SELLER' ? 'primary' : 'secondary';
  };

  if (loading && conversations.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="100%">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={2}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0' }}>
        <Typography variant="h6" gutterBottom>
          Messages
          {unreadCount > 0 && (
            <Chip 
              label={unreadCount} 
              size="small" 
              color="primary" 
              sx={{ ml: 1 }}
            />
          )}
        </Typography>
        
        <TextField
          fullWidth
          size="small"
          placeholder="Search conversations..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{ mt: 1 }}
        />
      </Box>

      {/* Conversations List */}
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {filteredConversations.length === 0 ? (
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
              No conversations yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Start a conversation with a seller or buyer
            </Typography>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {filteredConversations.map((conversation, index) => (
              <React.Fragment key={conversation.partnerId}>
                <ListItem disablePadding>
                  <ListItemButton
                    selected={selectedConversationId === conversation.partnerId}
                    onClick={() => onSelectConversation(conversation)}
                    sx={{
                      py: 1.5,
                      px: 2,
                      '&.Mui-selected': {
                        backgroundColor: 'primary.light',
                        '&:hover': {
                          backgroundColor: 'primary.light',
                        },
                      },
                    }}
                  >
                    <ListItemAvatar>
                      <Badge
                        overlap="circular"
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                        badgeContent={
                          conversation.unreadCount > 0 ? (
                            <Chip
                              label={conversation.unreadCount}
                              size="small"
                              color="primary"
                              sx={{ 
                                height: 18, 
                                minWidth: 18, 
                                fontSize: '0.75rem',
                                '& .MuiChip-label': { px: 0.5 }
                              }}
                            />
                          ) : null
                        }
                      >
                        <Avatar
                          sx={{
                            bgcolor: getPartnerColor(conversation.partnerRole) + '.main',
                            width: 48,
                            height: 48,
                          }}
                        >
                          {getPartnerIcon(conversation.partnerRole)}
                        </Avatar>
                      </Badge>
                    </ListItemAvatar>
                    
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" justifyContent="space-between">
                          <Typography 
                            variant="subtitle1" 
                            fontWeight={conversation.unreadCount > 0 ? 600 : 400}
                            sx={{ 
                              color: conversation.unreadCount > 0 ? 'text.primary' : 'text.secondary',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1
                            }}
                          >
                            {conversation.partnerName}
                            <Chip
                              label={conversation.partnerRole}
                              size="small"
                              variant="outlined"
                              color={getPartnerColor(conversation.partnerRole)}
                              sx={{ fontSize: '0.7rem', height: 20 }}
                            />
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatLastMessageTime(conversation.lastMessageTime)}
                          </Typography>
                        </Box>
                      }
                      secondary={
                        <Typography
                          variant="body2"
                          color={conversation.unreadCount > 0 ? 'text.primary' : 'text.secondary'}
                          sx={{
                            fontWeight: conversation.unreadCount > 0 ? 500 : 400,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {truncateMessage(conversation.lastMessage)}
                        </Typography>
                      }
                    />
                  </ListItemButton>
                </ListItem>
                {index < filteredConversations.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        )}
      </Box>
    </Box>
  );
};

export default ChatList;
