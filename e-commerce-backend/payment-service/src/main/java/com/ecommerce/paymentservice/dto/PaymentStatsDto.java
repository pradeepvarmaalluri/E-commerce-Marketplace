package com.ecommerce.paymentservice.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.util.Map;

@Data
public class PaymentStatsDto {
    private Long totalPayments;
    private BigDecimal totalRevenue;
    private BigDecimal totalRefunds;
    private Map<String, Long> paymentsByStatus;
    private Map<String, BigDecimal> revenueByMonth;
    private Long successfulPayments;
    private Long failedPayments;
    private Long pendingPayments;
}
