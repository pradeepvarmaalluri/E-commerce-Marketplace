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
public class ConversationPartnerDto {
	private Long partnerId;
	private String partnerName;
	private String lastMessageContent;
	private LocalDateTime lastMessageTimestamp;
	private long unreadCount;
}
