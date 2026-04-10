package com.ecommerce.messagingservice.service;

import com.ecommerce.messagingservice.dto.CreateMessageRequest;
import com.ecommerce.messagingservice.dto.MessageDto;
import com.ecommerce.messagingservice.entity.Message;
import com.ecommerce.messagingservice.exception.ResourceNotFoundException;
import com.ecommerce.messagingservice.repository.MessageRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MessageServiceTest {

    @Mock
    private MessageRepository messageRepository;

    @Mock
    private JdbcTemplate jdbcTemplate;

    @InjectMocks
    private MessageService messageService;

    private Message message;
    private CreateMessageRequest createMessageRequest;

    @BeforeEach
    void setUp() {
        message = Message.builder()
                .id(1L)
                .senderId(1L)
                .recipientId(2L)
                .messageContent("Hello")
                .timestamp(LocalDateTime.now())
                .isRead(false)
                .build();

        createMessageRequest = new CreateMessageRequest();
        createMessageRequest.setRecipientId(2L);
        createMessageRequest.setMessageContent("Hello");
    }

    @Test
    void sendMessage_Success()
    {
        // Arrange
        when(jdbcTemplate.queryForObject(eq("SELECT COUNT(*) FROM users WHERE id = ? AND status = 'ACTIVE'"), eq(Integer.class), eq(1L)))
                .thenReturn(1);
        when(jdbcTemplate.queryForObject(eq("SELECT COUNT(*) FROM users WHERE id = ? AND status = 'ACTIVE'"), eq(Integer.class), eq(2L)))
                .thenReturn(1);
        when(messageRepository.save(any(Message.class))).thenReturn(message);
        when(jdbcTemplate.queryForObject(eq("SELECT name FROM users WHERE id = ? AND status = 'ACTIVE'"), eq(String.class), eq(1L)))
                .thenReturn("Sender")
                .thenReturn(null);
        when(jdbcTemplate.queryForObject(eq("SELECT name FROM users WHERE id = ? AND status = 'ACTIVE'"), eq(String.class), eq(2L)))
                .thenReturn("Recipient");

        // Act
        MessageDto result = messageService.sendMessage(createMessageRequest, 1L);

        // Assert
        assertNotNull(result);
        assertEquals("Hello", result.getMessageContent());
        assertEquals(1L, result.getSenderId());
        assertEquals(2L, result.getRecipientId());
        verify(messageRepository, times(1)).save(any(Message.class));
    }

    @Test
    void sendMessage_RecipientNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        when(jdbcTemplate.queryForObject(eq("SELECT COUNT(*) FROM users WHERE id = ? AND status = 'ACTIVE'"), eq(Integer.class), eq(1L)))
                .thenReturn(1);
        when(jdbcTemplate.queryForObject(eq("SELECT COUNT(*) FROM users WHERE id = ? AND status = 'ACTIVE'"), eq(Integer.class), eq(2L)))
                .thenReturn(0);

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, () -> {
            messageService.sendMessage(createMessageRequest, 1L);
        });
        verify(messageRepository, never()).save(any(Message.class));
    }

    @Test
    void getConversation_Success() {
        // Arrange
        when(messageRepository.findBySenderIdAndRecipientIdOrSenderIdAndRecipientIdOrderByTimestampAsc(1L, 2L, 2L, 1L))
                .thenReturn(Collections.singletonList(message));
        when(jdbcTemplate.queryForObject(eq("SELECT name FROM users WHERE id = ? AND status = 'ACTIVE'"), eq(String.class), eq(1L)))
                .thenReturn("Sender");
        when(jdbcTemplate.queryForObject(eq("SELECT name FROM users WHERE id = ? AND status = 'ACTIVE'"), eq(String.class), eq(2L)))
                .thenReturn("Recipient");

        // Act
        List<MessageDto> result = messageService.getConversation(1L, 2L);

        // Assert
        assertNotNull(result);
        assertFalse(result.isEmpty());
        assertEquals(1, result.size());
        assertEquals("Hello", result.get(0).getMessageContent());
    }
}
