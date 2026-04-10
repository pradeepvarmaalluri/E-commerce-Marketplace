package com.ecommerce.orderservice.dto;

import lombok.Data;

import jakarta.validation.constraints.NotNull;
import com.ecommerce.orderservice.entity.Order;

@Data
public class OrderStatusUpdateRequest {
    
    @NotNull(message = "Status cannot be null")
    private Order.OrderStatus status;
    
    private String trackingNumber;
    private String notes;
}
