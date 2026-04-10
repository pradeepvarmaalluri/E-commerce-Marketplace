package com.ecommerce.productservice.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class CartDto {
    private Long id;
    private Long userId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<CartItemDto> cartItems;
    private BigDecimal totalAmount;
    private String appliedCouponCode;
    private BigDecimal discountAmount;
    private BigDecimal totalAmountAfterDiscount;
}
