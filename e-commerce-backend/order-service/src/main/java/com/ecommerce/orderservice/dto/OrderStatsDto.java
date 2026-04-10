package com.ecommerce.orderservice.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.util.Map;

@Data
public class OrderStatsDto {
    private Long totalOrders;
    private BigDecimal totalRevenue;
    private Map<String, Long> ordersByStatus;
    private Map<String, BigDecimal> revenueByMonth;
    private Long pendingOrders;
    private Long shippedOrders;
    private Long deliveredOrders;
}
