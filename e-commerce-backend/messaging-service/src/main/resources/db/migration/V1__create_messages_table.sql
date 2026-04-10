-- Creates messages table for messaging-service
CREATE TABLE IF NOT EXISTS messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sender_id BIGINT NOT NULL,
    recipient_id BIGINT NOT NULL,
    message_content TEXT NOT NULL,
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    INDEX idx_sender_recipient (sender_id, recipient_id),
    INDEX idx_recipient_read (recipient_id, is_read),
    INDEX idx_messages_timestamp (timestamp)
);


