package com.ecommerce.messagingservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MessageSummaryDto {
    private Long id;
    private Long senderId;
    private String senderName;
    private Long recipientId;
    private String recipientName;
    private String messageContent;
    private LocalDateTime timestamp;
    private boolean isRead;
    private String conversationPartner;
    private Long conversationPartnerId;
}
