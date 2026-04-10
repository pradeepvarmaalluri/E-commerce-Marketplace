package com.ecommerce.orderservice.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class OrderTrackingDto {
    private Long orderId;
    private String status;
    private String trackingNumber;
    private LocalDateTime orderDate;
    private LocalDateTime confirmedDate;
    private LocalDateTime shippedDate;
    private LocalDateTime deliveredDate;
    private String shippingAddress;
    private List<OrderItemDto> orderItems;
    private String notes;
}
