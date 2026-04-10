package com.ecommerce.paymentservice.entity;

import lombok.Data;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Data
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long orderId;
    private Long userId;
    private String transactionId;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;
    
    @Enumerated(EnumType.STRING)
    private PaymentStatus status = PaymentStatus.PENDING;
    
    private BigDecimal amount;
    private String currency = "INR";
    private String paymentMethod;
    private LocalDateTime paymentDate;
    private LocalDateTime createdAt = LocalDateTime.now();
    private String invoiceNumber;
    private String customerEmail;
    private String customerName;

    // Track whether refund processed email has been sent (for idempotent notifications)
    private Boolean refundEmailSent = false;

    public enum PaymentStatus {
        PENDING, SUCCESS, FAILED, REFUNDED, CANCELLED
    }
}
