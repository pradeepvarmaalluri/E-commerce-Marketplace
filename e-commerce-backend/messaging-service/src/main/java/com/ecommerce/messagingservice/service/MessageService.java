package com.ecommerce.messagingservice.service;

import com.ecommerce.messagingservice.dto.*;
import com.ecommerce.messagingservice.entity.Message;
import com.ecommerce.messagingservice.exception.ResourceNotFoundException;
import com.ecommerce.messagingservice.repository.MessageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class MessageService {

    private final MessageRepository messageRepository;
    private final JdbcTemplate jdbcTemplate;

    private static final String USER_EXISTS_QUERY = "SELECT COUNT(*) FROM `user` WHERE id = ? AND status = 'ACTIVE'";
    private static final String USER_NAME_QUERY = "SELECT name FROM `user` WHERE id = ? AND status = 'ACTIVE'";
    private static final String USER_ROLE_QUERY = "SELECT role FROM `user` WHERE id = ? AND status = 'ACTIVE'";
    private static final String BUYER_SELLER_RELATION_EXISTS =
            "SELECT COUNT(*) FROM orders o " +
            "JOIN order_item oi ON oi.order_id = o.id " +
            "WHERE o.user_id = ? AND oi.seller_id = ?";

    private static final String UNREAD_COUNT_QUERY =
            "SELECT COUNT(*) FROM messages WHERE recipient_id = ? AND sender_id = ? AND is_read = false";

    private static final String LAST_MESSAGE_QUERY =
            "SELECT message_content, timestamp FROM messages " +
            "WHERE (sender_id = ? AND recipient_id = ?) OR (sender_id = ? AND recipient_id = ?) " +
            "ORDER BY timestamp DESC LIMIT 1";

    private static final String BUYER_SELLER_ORDER_RELATION =
            "SELECT COUNT(*) FROM orders o " +
            "JOIN order_item oi ON oi.order_id = o.id " +
            "WHERE o.id = ? AND o.user_id = ? AND oi.seller_id = ?";

    public MessageDto sendMessage(CreateMessageRequest request, Long senderId) {
        log.info("Sending message from user {} to user {}", senderId, request.getRecipientId());
        
        // Validate input
        validateMessageRequest(request);
        validateUserExists(senderId);
        validateUserExists(request.getRecipientId());
        
        // Prevent self-messaging
        if (senderId.equals(request.getRecipientId())) {
            throw new IllegalArgumentException("Cannot send message to yourself");
        }

        try {
            Message message = Message.builder()
                    .senderId(senderId)
                    .recipientId(request.getRecipientId())
                    .messageContent(request.getMessageContent().trim())
                    .isRead(false)
                    .timestamp(LocalDateTime.now())
                    .build();
            
            Message savedMessage = messageRepository.save(message);
            log.info("Message sent successfully with ID: {}", savedMessage.getId());
            
            return toDto(savedMessage);
        } catch (DataAccessException e) {
            log.error("Database error while sending message", e);
            throw new RuntimeException("Failed to send message", e);
        }
    }

    public MessageDto sendBuyerToSellerMessage(Long buyerId, Long sellerId, String content) {
        log.info("Buyer {} sending message to seller {}", buyerId, sellerId);
        validateUserExists(buyerId);
        validateUserExists(sellerId);
        validateRole(buyerId, "BUYER");
        validateRole(sellerId, "SELLER");
        validateBuyerSellerRelation(buyerId, sellerId);

        CreateMessageRequest req = new CreateMessageRequest(sellerId, content);
        return sendMessage(req, buyerId);
    }

    public MessageDto sendSellerToBuyerMessage(Long sellerId, Long buyerId, String content) {
        log.info("Seller {} sending message to buyer {}", sellerId, buyerId);
        validateUserExists(sellerId);
        validateUserExists(buyerId);
        validateRole(sellerId, "SELLER");
        validateRole(buyerId, "BUYER");
        validateBuyerSellerRelation(buyerId, sellerId);

        CreateMessageRequest req = new CreateMessageRequest(buyerId, content);
        return sendMessage(req, sellerId);
    }

    public MessageDto sendBuyerToSellerMessageForOrder(Long buyerId, Long sellerId, Long orderId, String content) {
        log.info("Buyer {} sending message to seller {} for order {}", buyerId, sellerId, orderId);
        validateUserExists(buyerId);
        validateUserExists(sellerId);
        validateRole(buyerId, "BUYER");
        validateRole(sellerId, "SELLER");
        validateBuyerSellerRelationForOrder(buyerId, sellerId, orderId);

        CreateMessageRequest req = new CreateMessageRequest(sellerId, content);
        return sendMessage(req, buyerId);
    }

    public MessageDto sendSellerToBuyerMessageForOrder(Long sellerId, Long buyerId, Long orderId, String content) {
        log.info("Seller {} sending message to buyer {} for order {}", sellerId, buyerId, orderId);
        validateUserExists(sellerId);
        validateUserExists(buyerId);
        validateRole(sellerId, "SELLER");
        validateRole(buyerId, "BUYER");
        validateBuyerSellerRelationForOrder(buyerId, sellerId, orderId);

        CreateMessageRequest req = new CreateMessageRequest(buyerId, content);
        return sendMessage(req, sellerId);
    }

    @Transactional(readOnly = true)
    public PaginatedResponse<MessageDto> getConversation(Long userId1, Long userId2, MessageQueryRequest queryRequest) {
        log.info("Retrieving conversation between users {} and {} with pagination", userId1, userId2);
        
        validateUserExists(userId1);
        validateUserExists(userId2);
        
        Pageable pageable = PageRequest.of(
                queryRequest.getPage(),
                queryRequest.getSize(),
                Sort.by("timestamp").ascending()
        );
        Page<Message> page = messageRepository
                .findBySenderIdAndRecipientIdOrSenderIdAndRecipientId(userId1, userId2, userId2, userId1, pageable);
        List<Message> messages = page.getContent();
        long totalElements = page.getTotalElements();
        
        List<MessageDto> messageDtos = messages.stream()
                .map(this::toDto)
                .collect(Collectors.toList());
        
        return buildPaginatedResponse(messageDtos, queryRequest.getPage(), queryRequest.getSize(), totalElements);
    }

    @Transactional(readOnly = true)
    public PaginatedResponse<MessageDto> getBuyerSellerConversation(Long buyerId, Long sellerId, MessageQueryRequest queryRequest) {
        log.info("Retrieving buyer-seller conversation (buyer: {}, seller: {})", buyerId, sellerId);
        validateUserExists(buyerId);
        validateUserExists(sellerId);
        validateRole(buyerId, "BUYER");
        validateRole(sellerId, "SELLER");
        validateBuyerSellerRelation(buyerId, sellerId);

        return getConversation(buyerId, sellerId, queryRequest);
    }

    @Transactional(readOnly = true)
    public PaginatedResponse<MessageDto> getBuyerSellerConversationForOrder(Long buyerId, Long sellerId, Long orderId, MessageQueryRequest queryRequest) {
        log.info("Retrieving buyer-seller conversation for order (buyer: {}, seller: {}, order: {})", buyerId, sellerId, orderId);
        validateUserExists(buyerId);
        validateUserExists(sellerId);
        validateRole(buyerId, "BUYER");
        validateRole(sellerId, "SELLER");
        validateBuyerSellerRelationForOrder(buyerId, sellerId, orderId);
        // Note: messages are not stored with orderId; we validate relationship for order and return the full conversation.
        return getConversation(buyerId, sellerId, queryRequest);
    }

    @Transactional(readOnly = true)
    public List<MessageDto> getConversation(Long userId1, Long userId2) {
        log.info("Retrieving full conversation between users {} and {}", userId1, userId2);
        
        validateUserExists(userId1);
        validateUserExists(userId2);
        
        List<Message> messages = messageRepository
                .findBySenderIdAndRecipientIdOrSenderIdAndRecipientIdOrderByTimestampAsc(userId1, userId2, userId2, userId1);
        return messages.stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PaginatedResponse<MessageSummaryDto> getUserMessages(Long userId, MessageQueryRequest queryRequest) {
        log.info("Retrieving messages for user {} with pagination", userId);
        
        validateUserExists(userId);
        
        Sort sort = ("ASC".equalsIgnoreCase(queryRequest.getSortDirection()))
                ? Sort.by(queryRequest.getSortBy()).ascending()
                : Sort.by(queryRequest.getSortBy()).descending();
        Pageable pageable = PageRequest.of(queryRequest.getPage(), queryRequest.getSize(), sort);
        Page<Message> page = messageRepository.findBySenderIdOrRecipientId(userId, userId, pageable);
        List<Message> messages = page.getContent();
        long totalElements = page.getTotalElements();
        
        List<MessageSummaryDto> messageDtos = messages.stream()
                .map(message -> toSummaryDto(message, userId))
                .collect(Collectors.toList());
        
        return buildPaginatedResponse(messageDtos, queryRequest.getPage(), queryRequest.getSize(), totalElements);
    }

    @Transactional(readOnly = true)
    public List<MessageDto> getUnreadMessages(Long userId) {
        log.info("Retrieving unread messages for user {}", userId);
        
        validateUserExists(userId);
        
        List<Message> messages = messageRepository.findByRecipientIdAndIsReadFalseOrderByTimestampDesc(userId);
        return messages.stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public void markAsRead(Long messageId, Long userId) {
        log.info("Marking message {} as read for user {}", messageId, userId);
        
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found with id: " + messageId));
        
        // Verify user has permission to mark this message as read
        if (!message.getRecipientId().equals(userId)) {
            throw new IllegalArgumentException("User is not authorized to mark this message as read");
        }
        
        if (!message.isRead()) {
            message.setRead(true);
            messageRepository.save(message);
        }
        log.info("Message {} marked as read", messageId);
    }

    public void markAsRead(MarkAsReadRequest request, Long userId) {
        markAsRead(request.getMessageId(), userId);
    }

    @Transactional(readOnly = true)
    public MessageDto getMessageById(Long messageId, Long userId) {
        log.info("Retrieving message {} for user {}", messageId, userId);
        
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found with id: " + messageId));
        
        // Verify user has permission to view this message
        if (!message.getSenderId().equals(userId) && !message.getRecipientId().equals(userId)) {
            throw new IllegalArgumentException("User is not authorized to view this message");
        }
        
        return toDto(message);
    }

    private void validateMessageRequest(CreateMessageRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Message request cannot be null");
        }
        if (request.getRecipientId() == null) {
            throw new IllegalArgumentException("Recipient ID is required");
        }
        if (!StringUtils.hasText(request.getMessageContent())) {
            throw new IllegalArgumentException("Message content cannot be empty");
        }
        if (request.getMessageContent().trim().length() > 1000) {
            throw new IllegalArgumentException("Message content cannot exceed 1000 characters");
        }
    }

    private void validateUserExists(Long userId) {
        try {
            Integer count = jdbcTemplate.queryForObject(USER_EXISTS_QUERY, Integer.class, userId);
            if (count == null || count == 0) {
                throw new ResourceNotFoundException("User not found with id: " + userId);
            }
        } catch (EmptyResultDataAccessException e) {
            throw new ResourceNotFoundException("User not found with id: " + userId);
        }
    }

    private void validateRole(Long userId, String expectedRole) {
        try {
            String role = jdbcTemplate.queryForObject(USER_ROLE_QUERY, String.class, userId);
            if (role == null || !expectedRole.equalsIgnoreCase(role)) {
                throw new IllegalArgumentException("User does not have required role: " + expectedRole);
            }
        } catch (EmptyResultDataAccessException e) {
            throw new ResourceNotFoundException("User not found with id: " + userId);
        }
    }

    private void validateBuyerSellerRelation(Long buyerId, Long sellerId) {
        Integer count = jdbcTemplate.queryForObject(BUYER_SELLER_RELATION_EXISTS, Integer.class, buyerId, sellerId);
        if (count == null || count == 0) {
            throw new IllegalArgumentException("No purchase history found between buyer and seller");
        }
    }

    private void validateBuyerSellerRelationForOrder(Long buyerId, Long sellerId, Long orderId) {
        Integer count = jdbcTemplate.queryForObject(BUYER_SELLER_ORDER_RELATION, Integer.class, orderId, buyerId, sellerId);
        if (count == null || count == 0) {
            throw new IllegalArgumentException("Buyer and seller are not related to the specified order");
        }
    }

    private String getUserNameById(Long userId) {
        try {
            return jdbcTemplate.queryForObject(USER_NAME_QUERY, String.class, userId);
        } catch (EmptyResultDataAccessException e) {
            log.warn("User name not found for user ID: {}", userId);
            return "Unknown User";
        }
    }

    @Transactional(readOnly = true)
    public PaginatedResponse<ConversationPartnerDto> listConversationPartners(Long userId, MessageQueryRequest queryRequest) {
        log.info("Listing conversation partners for user {}", userId);
        validateUserExists(userId);

        // Fetch partner IDs via distinct union over sender/recipient
        String partnerIdsSql = "SELECT DISTINCT other_id FROM (" +
                "SELECT sender_id AS other_id FROM messages WHERE recipient_id = ? " +
                "UNION " +
                "SELECT recipient_id AS other_id FROM messages WHERE sender_id = ?" +
                ") t ORDER BY other_id ASC LIMIT ? OFFSET ?";

        int offset = queryRequest.getPage() * queryRequest.getSize();
        List<Long> partnerIds = jdbcTemplate.queryForList(partnerIdsSql, Long.class, userId, userId, queryRequest.getSize(), offset);

        List<ConversationPartnerDto> partners = partnerIds.stream().map(partnerId -> {
            String name = getUserNameById(partnerId);
            // Unread count from partner -> userId
            Long unread = jdbcTemplate.queryForObject(UNREAD_COUNT_QUERY, Long.class, userId, partnerId);
            // Last message for this pair
            ConversationPartnerDto.ConversationPartnerDtoBuilder builder = ConversationPartnerDto.builder()
                    .partnerId(partnerId)
                    .partnerName(name)
                    .unreadCount(unread == null ? 0L : unread);

            jdbcTemplate.query(LAST_MESSAGE_QUERY, rs -> {
                builder.lastMessageContent(rs.getString("message_content"));
                builder.lastMessageTimestamp(rs.getTimestamp("timestamp").toLocalDateTime());
            }, userId, partnerId, partnerId, userId);

            return builder.build();
        }).collect(Collectors.toList());

        // Total partners count
        String countSql = "SELECT COUNT(*) FROM (" +
                "SELECT sender_id AS other_id FROM messages WHERE recipient_id = ? " +
                "UNION " +
                "SELECT recipient_id AS other_id FROM messages WHERE sender_id = ?" +
                ") x";
        Long total = jdbcTemplate.queryForObject(countSql, Long.class, userId, userId);

        return buildPaginatedResponse(partners, queryRequest.getPage(), queryRequest.getSize(), total == null ? 0 : total);
    }

    public void markConversationAsRead(Long userId, Long partnerId) {
        log.info("Marking conversation as read for user {} with partner {}", userId, partnerId);
        validateUserExists(userId);
        validateUserExists(partnerId);
        String sql = "UPDATE messages SET is_read = true WHERE recipient_id = ? AND sender_id = ? AND is_read = false";
        jdbcTemplate.update(sql, userId, partnerId);
    }

    private MessageDto toDto(Message message) {
        String senderName = getUserNameById(message.getSenderId());
        String recipientName = getUserNameById(message.getRecipientId());

        return MessageDto.builder()
                .id(message.getId())
                .senderId(message.getSenderId())
                .senderName(senderName)
                .recipientId(message.getRecipientId())
                .recipientName(recipientName)
                .messageContent(message.getMessageContent())
                .timestamp(message.getTimestamp())
                .isRead(message.isRead())
                .build();
    }

    private MessageSummaryDto toSummaryDto(Message message, Long currentUserId) {
        String senderName = getUserNameById(message.getSenderId());
        String recipientName = getUserNameById(message.getRecipientId());
        
        // Determine conversation partner based on current user
        String conversationPartner;
        Long conversationPartnerId;
        if (message.getSenderId().equals(currentUserId)) {
            // Current user is the sender, conversation partner is recipient
            conversationPartner = recipientName;
            conversationPartnerId = message.getRecipientId();
        } else {
            // Current user is the recipient, conversation partner is sender
            conversationPartner = senderName;
            conversationPartnerId = message.getSenderId();
        }

        return MessageSummaryDto.builder()
                .id(message.getId())
                .senderId(message.getSenderId())
                .senderName(senderName)
                .recipientId(message.getRecipientId())
                .recipientName(recipientName)
                .messageContent(message.getMessageContent())
                .timestamp(message.getTimestamp())
                .isRead(message.isRead())
                .conversationPartner(conversationPartner)
                .conversationPartnerId(conversationPartnerId)
                .build();
    }

    private <T> PaginatedResponse<T> buildPaginatedResponse(List<T> content, int page, int size, long totalElements) {
        int totalPages = (int) Math.ceil((double) totalElements / size);
        
        return PaginatedResponse.<T>builder()
                .content(content)
                .page(page)
                .size(size)
                .totalElements(totalElements)
                .totalPages(totalPages)
                .first(page == 0)
                .last(page >= totalPages - 1)
                .hasNext(page < totalPages - 1)
                .hasPrevious(page > 0)
                .build();
    }
}
