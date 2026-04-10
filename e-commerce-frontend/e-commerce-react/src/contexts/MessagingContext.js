import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { messagingAPI } from '../services/api';

const MessagingContext = createContext();

const initialState = {
  conversations: [],
  currentConversation: null,
  messages: [],
  unreadCount: 0,
  loading: false,
  error: null,
  onlineUsers: new Set(),
};

const messagingReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    
    case 'SET_CONVERSATIONS':
      return { ...state, conversations: action.payload, loading: false };
    
    case 'SET_CURRENT_CONVERSATION':
      return { ...state, currentConversation: action.payload };
    
    case 'ADD_CONVERSATION':
      return {
        ...state,
        conversations: [action.payload, ...state.conversations]
      };
    
    case 'SET_MESSAGES':
      return { ...state, messages: action.payload, loading: false };
    
    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload],
        conversations: state.conversations.map(conv => 
          conv.partnerId === action.payload.senderId || conv.partnerId === action.payload.recipientId
            ? { ...conv, lastMessage: action.payload.messageContent, lastMessageTime: action.payload.timestamp }
            : conv
        )
      };
    
    case 'UPDATE_MESSAGE':
      return {
        ...state,
        messages: state.messages.map(msg => 
          msg.id === action.payload.id ? { ...msg, ...action.payload } : msg
        )
      };
    
    case 'MARK_CONVERSATION_READ': {
      const partnerId = action.payload;
      return {
        ...state,
        conversations: state.conversations.map(conv => 
          conv.partnerId === partnerId 
            ? { ...conv, unreadCount: 0 }
            : conv
        ),
        // Only mark incoming messages (from partner) as read
        messages: state.messages.map(msg => 
          (msg.senderId === partnerId && !msg.isRead)
            ? { ...msg, isRead: true }
            : msg
        )
      };
    }
    
    case 'SET_UNREAD_COUNT':
      return { ...state, unreadCount: action.payload };
    
    case 'SET_ONLINE_USERS':
      return { ...state, onlineUsers: new Set(action.payload) };
    
    case 'ADD_ONLINE_USER':
      return { ...state, onlineUsers: new Set([...state.onlineUsers, action.payload]) };
    
    case 'REMOVE_ONLINE_USER':
      const newOnlineUsers = new Set(state.onlineUsers);
      newOnlineUsers.delete(action.payload);
      return { ...state, onlineUsers: newOnlineUsers };
    
    default:
      return state;
  }
};

export const MessagingProvider = ({ children }) => {
  const [state, dispatch] = useReducer(messagingReducer, initialState);
  const { user } = useSelector((state) => state.auth);

  // Load conversations on mount
  useEffect(() => {
    if (user) {
      loadConversations();
      loadUnreadCount();
    }
  }, [user]);

  // Poll for new messages every 5 seconds
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      loadUnreadCount();
      if (state.currentConversation) {
        loadMessages(state.currentConversation.partnerId);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [user, state.currentConversation]);

  const loadConversations = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await messagingAPI.getConversationPartners({ page: 0, size: 50 });
      dispatch({ type: 'SET_CONVERSATIONS', payload: response.data.content || response.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  const loadMessages = async (partnerId, page = 0, size = 50) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await messagingAPI.getConversation(partnerId, { page, size });
      dispatch({ type: 'SET_MESSAGES', payload: response.data.content || response.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  const loadUnreadCount = async () => {
    try {
      const response = await messagingAPI.getUnreadMessages();
      const unreadCount = response.data.length;
      dispatch({ type: 'SET_UNREAD_COUNT', payload: unreadCount });
    } catch (error) {
      console.error('Error loading unread count:', error);
    }
  };

  const sendMessage = async (recipientId, messageContent) => {
    try {
      const response = await messagingAPI.sendMessage({
        recipientId,
        messageContent
      });
      
      dispatch({ type: 'ADD_MESSAGE', payload: response.data });
      return response.data;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    }
  };

  const sendBuyerToSellerMessage = async (sellerId, messageContent) => {
    try {
      const response = await messagingAPI.sendBuyerToSeller(sellerId, {
        messageContent
      });
      
      dispatch({ type: 'ADD_MESSAGE', payload: response.data });
      return response.data;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    }
  };

  const sendSellerToBuyerMessage = async (buyerId, messageContent) => {
    try {
      const response = await messagingAPI.sendSellerToBuyer(buyerId, {
        messageContent
      });
      
      dispatch({ type: 'ADD_MESSAGE', payload: response.data });
      return response.data;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    }
  };

  const markConversationAsRead = async (partnerId) => {
    try {
      // Backend marks partner->me messages as read for this conversation
      await messagingAPI.markConversationAsRead(partnerId);
      dispatch({ type: 'MARK_CONVERSATION_READ', payload: partnerId });
    } catch (error) {
      console.error('Error marking conversation as read:', error);
    }
  };

  const selectConversation = async (partnerId) => {
    const conversation = state.conversations.find(conv => conv.partnerId === partnerId);
    if (conversation) {
      dispatch({ type: 'SET_CURRENT_CONVERSATION', payload: conversation });
      await loadMessages(partnerId);
      await markConversationAsRead(partnerId);
    }
  };

  const startNewConversation = async (partnerId, partnerRole = 'SELLER', productId = null, orderId = null) => {
    try {
      // Check if conversation already exists
      const existingConversation = state.conversations.find(conv => conv.partnerId === partnerId);
      
      if (existingConversation) {
        // If conversation exists, just select it
        await selectConversation(partnerId);
        return existingConversation;
      }

      // Create a new conversation object for the UI
      const newConversation = {
        partnerId,
        partnerRole,
        partnerName: `User ${partnerId}`, // Will be updated when we load partner info
        lastMessage: null,
        lastMessageTime: null,
        unreadCount: 0,
        productId,
        orderId
      };

      // Add to conversations list
      dispatch({ type: 'ADD_CONVERSATION', payload: newConversation });
      
      // Set as current conversation
      dispatch({ type: 'SET_CURRENT_CONVERSATION', payload: newConversation });
      
      // Load messages (will be empty for new conversation)
      await loadMessages(partnerId);
      
      return newConversation;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    }
  };

  const clearCurrentConversation = () => {
    dispatch({ type: 'SET_CURRENT_CONVERSATION', payload: null });
    dispatch({ type: 'SET_MESSAGES', payload: [] });
  };

  const value = {
    ...state,
    loadConversations,
    loadMessages,
    sendMessage,
    sendBuyerToSellerMessage,
    sendSellerToBuyerMessage,
    markConversationAsRead,
    selectConversation,
    startNewConversation,
    clearCurrentConversation,
    loadUnreadCount,
  };

  return (
    <MessagingContext.Provider value={value}>
      {children}
    </MessagingContext.Provider>
  );
};

export const useMessaging = () => {
  const context = useContext(MessagingContext);
  if (!context) {
    throw new Error('useMessaging must be used within a MessagingProvider');
  }
  return context;
};
