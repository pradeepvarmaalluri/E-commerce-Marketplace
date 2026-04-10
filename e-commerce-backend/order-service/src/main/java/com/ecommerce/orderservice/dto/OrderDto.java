package com.ecommerce.orderservice.dto;

import lombok.Data;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class OrderDto {
    private Long id;

    // userId comes from token server-side
    private Long userId;

    private BigDecimal totalPrice;
    private String status;

    @NotEmpty(message = "Shipping address cannot be blank")
    private String shippingAddress;

    private LocalDateTime orderDate;

    @NotEmpty(message = "Order items cannot be empty")
    private List<OrderItemDto> orderItems;

    private String appliedCouponCode;
    private BigDecimal discountAmount;

    private String trackingNumber;
    
    // Customer details
    private String customerName;
    private String customerEmail;
    private String customerPhone;
}
