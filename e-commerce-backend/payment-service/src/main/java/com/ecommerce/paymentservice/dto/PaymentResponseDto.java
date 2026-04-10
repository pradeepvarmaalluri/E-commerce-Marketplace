package com.ecommerce.paymentservice.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class PaymentResponseDto {
    private Long id;
    private Long orderId;
    private String transactionId;
    private String status;
    private BigDecimal amount;
    private LocalDateTime paymentDate;
}
