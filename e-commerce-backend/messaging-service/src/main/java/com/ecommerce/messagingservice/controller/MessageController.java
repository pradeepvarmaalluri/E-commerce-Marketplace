package com.ecommerce.messagingservice.controller;

import com.ecommerce.messagingservice.dto.*;
import com.ecommerce.messagingservice.service.MessageService;
import com.ecommerce.messagingservice.util.JwtUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/messages")
@RequiredArgsConstructor
@Slf4j
public class MessageController {

    private final MessageService messageService;
    private final JwtUtil jwtUtil;

    @PostMapping
    public ResponseEntity<ApiResponse<MessageDto>> sendMessage(
            @RequestHeader("Authorization") String token,
            @Valid @RequestBody CreateMessageRequest request) {
        
        log.info("Received request to send message to user: {}", request.getRecipientId());
        
        try {
        Long senderId = jwtUtil.getUserIdFromToken(token);
        MessageDto message = messageService.sendMessage(request, senderId);
            
            ApiResponse<MessageDto> response = ApiResponse.success(message, "Message sent successfully");
        return new ResponseEntity<>(response, HttpStatus.CREATED);
        } catch (Exception e) {
            log.error("Error sending message", e);
            ApiResponse<MessageDto> response = ApiResponse.error("Failed to send message: " + e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        }
    }

    // List conversation partners for current user
    @GetMapping("/partners")
    public ResponseEntity<ApiResponse<PaginatedResponse<ConversationPartnerDto>>> listConversationPartners(
            @RequestHeader("Authorization") String token,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        try {
            Long userId = jwtUtil.getUserIdFromToken(token);
            MessageQueryRequest query = new MessageQueryRequest(page, size, "timestamp", "DESC");
            PaginatedResponse<ConversationPartnerDto> partners = messageService.listConversationPartners(userId, query);
            return ResponseEntity.ok(ApiResponse.success(partners, "Conversation partners retrieved"));
        } catch (Exception e) {
            log.error("Error listing conversation partners", e);
            return new ResponseEntity<>(ApiResponse.error(e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }

    // Mark entire conversation as read
    @PutMapping("/partners/{partnerId}/read")
    public ResponseEntity<ApiResponse<Void>> markConversationAsRead(
            @RequestHeader("Authorization") String token,
            @PathVariable Long partnerId) {
        try {
            Long userId = jwtUtil.getUserIdFromToken(token);
            messageService.markConversationAsRead(userId, partnerId);
            return ResponseEntity.ok(ApiResponse.success(null, "Conversation marked as read"));
        } catch (Exception e) {
            log.error("Error marking conversation as read", e);
            return new ResponseEntity<>(ApiResponse.error(e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/conversation/{recipientId}")
    public ResponseEntity<ApiResponse<PaginatedResponse<MessageDto>>> getConversation(
            @RequestHeader("Authorization") String token,
            @PathVariable Long recipientId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        log.info("Retrieving conversation with user: {} (page: {}, size: {})", recipientId, page, size);
        
        try {
            Long senderId = jwtUtil.getUserIdFromToken(token);
            MessageQueryRequest queryRequest = new MessageQueryRequest(page, size, "timestamp", "ASC");
            
            PaginatedResponse<MessageDto> conversation = messageService.getConversation(senderId, recipientId, queryRequest);
            
            ApiResponse<PaginatedResponse<MessageDto>> response = ApiResponse.success(conversation, "Conversation retrieved successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error retrieving conversation", e);
            ApiResponse<PaginatedResponse<MessageDto>> response = ApiResponse.error("Failed to retrieve conversation: " + e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/conversation/{recipientId}/full")
    public ResponseEntity<ApiResponse<java.util.List<MessageDto>>> getFullConversation(
            @RequestHeader("Authorization") String token,
            @PathVariable Long recipientId) {
        
        log.info("Retrieving full conversation with user: {}", recipientId);
        
        try {
        Long senderId = jwtUtil.getUserIdFromToken(token);
            java.util.List<MessageDto> conversation = messageService.getConversation(senderId, recipientId);
            
            ApiResponse<java.util.List<MessageDto>> response = ApiResponse.success(conversation, "Full conversation retrieved successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error retrieving full conversation", e);
            ApiResponse<java.util.List<MessageDto>> response = ApiResponse.error("Failed to retrieve conversation: " + e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PaginatedResponse<MessageSummaryDto>>> getUserMessages(
            @RequestHeader("Authorization") String token,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "timestamp") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDirection) {
        
        log.info("Retrieving user messages (page: {}, size: {}, sortBy: {}, sortDirection: {})", page, size, sortBy, sortDirection);
        
        try {
            Long userId = jwtUtil.getUserIdFromToken(token);
            MessageQueryRequest queryRequest = new MessageQueryRequest(page, size, sortBy, sortDirection);
            
            PaginatedResponse<MessageSummaryDto> messages = messageService.getUserMessages(userId, queryRequest);
            
            ApiResponse<PaginatedResponse<MessageSummaryDto>> response = ApiResponse.success(messages, "User messages retrieved successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error retrieving user messages", e);
            ApiResponse<PaginatedResponse<MessageSummaryDto>> response = ApiResponse.error("Failed to retrieve messages: " + e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/unread")
    public ResponseEntity<ApiResponse<java.util.List<MessageDto>>> getUnreadMessages(
            @RequestHeader("Authorization") String token) {
        
        log.info("Retrieving unread messages");
        
        try {
            Long userId = jwtUtil.getUserIdFromToken(token);
            java.util.List<MessageDto> unreadMessages = messageService.getUnreadMessages(userId);
            
            ApiResponse<java.util.List<MessageDto>> response = ApiResponse.success(unreadMessages, "Unread messages retrieved successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error retrieving unread messages", e);
            ApiResponse<java.util.List<MessageDto>> response = ApiResponse.error("Failed to retrieve unread messages: " + e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/{messageId}")
    public ResponseEntity<ApiResponse<MessageDto>> getMessageById(
            @RequestHeader("Authorization") String token,
            @PathVariable Long messageId) {
        
        log.info("Retrieving message: {}", messageId);
        
        try {
            Long userId = jwtUtil.getUserIdFromToken(token);
            MessageDto message = messageService.getMessageById(messageId, userId);
            
            ApiResponse<MessageDto> response = ApiResponse.success(message, "Message retrieved successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error retrieving message", e);
            ApiResponse<MessageDto> response = ApiResponse.error("Failed to retrieve message: " + e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/{messageId}/read")
    public ResponseEntity<ApiResponse<Void>> markAsRead(
            @RequestHeader("Authorization") String token,
            @PathVariable Long messageId) {
        
        log.info("Marking message as read: {}", messageId);
        
        try {
            Long userId = jwtUtil.getUserIdFromToken(token);
            messageService.markAsRead(messageId, userId);
            
            ApiResponse<Void> response = ApiResponse.success(null, "Message marked as read successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error marking message as read", e);
            ApiResponse<Void> response = ApiResponse.error("Failed to mark message as read: " + e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/read")
    public ResponseEntity<ApiResponse<Void>> markAsRead(
            @RequestHeader("Authorization") String token,
            @Valid @RequestBody MarkAsReadRequest request) {
        
        log.info("Marking message as read: {}", request.getMessageId());
        
        try {
            Long userId = jwtUtil.getUserIdFromToken(token);
            messageService.markAsRead(request, userId);
            
            ApiResponse<Void> response = ApiResponse.success(null, "Message marked as read successfully");
        return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error marking message as read", e);
            ApiResponse<Void> response = ApiResponse.error("Failed to mark message as read: " + e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
        }
    }

    // Buyer -> Seller message
    @PostMapping("/buyer/{sellerId}")
    public ResponseEntity<ApiResponse<MessageDto>> sendBuyerToSeller(
            @RequestHeader("Authorization") String token,
            @PathVariable Long sellerId,
            @RequestBody @Valid com.ecommerce.messagingservice.dto.SimpleMessageRequest body) {
        try {
            Long buyerId = jwtUtil.getUserIdFromToken(token);
            MessageDto dto = messageService.sendBuyerToSellerMessage(buyerId, sellerId, body.getMessageContent());
            return new ResponseEntity<>(ApiResponse.success(dto, "Message sent to seller"), HttpStatus.CREATED);
        } catch (Exception e) {
            log.error("Error sending buyer->seller message", e);
            return new ResponseEntity<>(ApiResponse.error(e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }

    // Seller -> Buyer message
    @PostMapping("/seller/{buyerId}")
    public ResponseEntity<ApiResponse<MessageDto>> sendSellerToBuyer(
            @RequestHeader("Authorization") String token,
            @PathVariable Long buyerId,
            @RequestBody @Valid com.ecommerce.messagingservice.dto.SimpleMessageRequest body) {
        try {
            Long sellerId = jwtUtil.getUserIdFromToken(token);
            MessageDto dto = messageService.sendSellerToBuyerMessage(sellerId, buyerId, body.getMessageContent());
            return new ResponseEntity<>(ApiResponse.success(dto, "Message sent to buyer"), HttpStatus.CREATED);
        } catch (Exception e) {
            log.error("Error sending seller->buyer message", e);
            return new ResponseEntity<>(ApiResponse.error(e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }

//    // Buyer -> Seller message for specific order
//    @PostMapping("/buyer/{sellerId}/orders/{orderId}")
//    public ResponseEntity<ApiResponse<MessageDto>> sendBuyerToSellerForOrder(
//            @RequestHeader("Authorization") String token,
//            @PathVariable Long sellerId,
//            @PathVariable Long orderId,
//            @RequestBody @Valid com.ecommerce.messagingservice.dto.SimpleMessageRequest body) {
//        try {
//            Long buyerId = jwtUtil.getUserIdFromToken(token);
//            MessageDto dto = messageService.sendBuyerToSellerMessageForOrder(buyerId, sellerId, orderId, body.getMessageContent());
//            return new ResponseEntity<>(ApiResponse.success(dto, "Message sent to seller for order"), HttpStatus.CREATED);
//        } catch (Exception e) {
//            log.error("Error sending buyer->seller message for order", e);
//            return new ResponseEntity<>(ApiResponse.error(e.getMessage()), HttpStatus.BAD_REQUEST);
//        }
//    }
//
//    // Seller -> Buyer message for specific order
//    @PostMapping("/seller/{buyerId}/orders/{orderId}")
//    public ResponseEntity<ApiResponse<MessageDto>> sendSellerToBuyerForOrder(
//            @RequestHeader("Authorization") String token,
//            @PathVariable Long buyerId,
//            @PathVariable Long orderId,
//            @RequestBody @Valid com.ecommerce.messagingservice.dto.SimpleMessageRequest body) {
//        try {
//            Long sellerId = jwtUtil.getUserIdFromToken(token);
//            MessageDto dto = messageService.sendSellerToBuyerMessageForOrder(sellerId, buyerId, orderId, body.getMessageContent());
//            return new ResponseEntity<>(ApiResponse.success(dto, "Message sent to buyer for order"), HttpStatus.CREATED);
//        } catch (Exception e) {
//            log.error("Error sending seller->buyer message for order", e);
//            return new ResponseEntity<>(ApiResponse.error(e.getMessage()), HttpStatus.BAD_REQUEST);
//        }
//    }

    // Buyer-Seller conversation for order (validated against order)
    @GetMapping("/buyer/{buyerId}/seller/{sellerId}/orders/{orderId}")
    public ResponseEntity<ApiResponse<PaginatedResponse<MessageDto>>> getBuyerSellerConversationForOrder(
            @RequestHeader("Authorization") String token,
            @PathVariable Long buyerId,
            @PathVariable Long sellerId,
            @PathVariable Long orderId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        try {
            jwtUtil.getUserIdFromToken(token);
            MessageQueryRequest query = new MessageQueryRequest(page, size, "timestamp", "ASC");
            PaginatedResponse<MessageDto> conv = messageService.getBuyerSellerConversationForOrder(buyerId, sellerId, orderId, query);
            return ResponseEntity.ok(ApiResponse.success(conv, "Buyer-Seller conversation for order retrieved"));
        } catch (Exception e) {
            log.error("Error fetching buyer-seller conversation for order", e);
            return new ResponseEntity<>(ApiResponse.error(e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }
    // Buyer-Seller conversation (enforces relation and roles)
    @GetMapping("/buyer/{buyerId}/seller/{sellerId}")
    public ResponseEntity<ApiResponse<PaginatedResponse<MessageDto>>> getBuyerSellerConversation(
            @RequestHeader("Authorization") String token,
            @PathVariable Long buyerId,
            @PathVariable Long sellerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        try {
            // Token owner can be either buyer or seller; service validates relation and roles
            jwtUtil.getUserIdFromToken(token); // ensure token is valid
            MessageQueryRequest query = new MessageQueryRequest(page, size, "timestamp", "ASC");
            PaginatedResponse<MessageDto> conv = messageService.getBuyerSellerConversation(buyerId, sellerId, query);
            return ResponseEntity.ok(ApiResponse.success(conv, "Buyer-Seller conversation retrieved"));
        } catch (Exception e) {
            log.error("Error fetching buyer-seller conversation", e);
            return new ResponseEntity<>(ApiResponse.error(e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }
}
