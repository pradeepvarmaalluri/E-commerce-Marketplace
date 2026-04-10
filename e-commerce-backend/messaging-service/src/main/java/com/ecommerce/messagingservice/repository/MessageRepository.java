package com.ecommerce.messagingservice.repository;

import com.ecommerce.messagingservice.entity.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

	// Full conversation ordered by timestamp
	List<Message> findBySenderIdAndRecipientIdOrSenderIdAndRecipientIdOrderByTimestampAsc(
			Long senderId1, Long recipientId1, Long senderId2, Long recipientId2);

	// Paginated conversation
	Page<Message> findBySenderIdAndRecipientIdOrSenderIdAndRecipientId(
			Long senderId1, Long recipientId1, Long senderId2, Long recipientId2, Pageable pageable);

	// Paginated messages for a user (as sender or recipient)
	Page<Message> findBySenderIdOrRecipientId(Long senderId, Long recipientId, Pageable pageable);

	// Unread messages for a user
	List<Message> findByRecipientIdAndIsReadFalseOrderByTimestampDesc(Long recipientId);
}
