package com.ecommerce.orderservice.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.Data;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "return_requests")
@Data
public class ReturnRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "order_id", nullable = false)
    @JsonIgnore
    private Order order;

    @Column(nullable = false)
    private Long orderItemId;

    @Column(nullable = false)
    private Long productId;

    @Column(nullable = false)
    private Long buyerId;

    @Column(nullable = false)
    private Long sellerId;

    @Enumerated(EnumType.STRING)
    @Column(length = 30, nullable = false)
    private ReturnStatus status = ReturnStatus.REQUESTED;

    @Column(length = 255)
    private String reason;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private ItemCondition conditionAfterInspection; // GOOD or DAMAGED

    private LocalDateTime requestedAt = LocalDateTime.now();
    private LocalDateTime approvedAt;
    private LocalDateTime rejectedAt;
    private LocalDateTime processedAt;

    public enum ReturnStatus {
        REQUESTED, APPROVED, REJECTED, PROCESSED
    }

    public enum ItemCondition {
        GOOD, DAMAGED
    }
}


