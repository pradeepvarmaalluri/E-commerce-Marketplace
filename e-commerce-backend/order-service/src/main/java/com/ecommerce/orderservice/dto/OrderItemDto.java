package com.ecommerce.orderservice.dto;

import lombok.Data;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

@Data
public class OrderItemDto {
    private Long id;

    @NotNull(message = "Product ID cannot be null")
    private Long productId;

    private Long sellerId; // Seller ID for tracking
    private String productName; // Product name for display

    @NotNull(message = "Quantity cannot be null")
    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity;

    private BigDecimal price;
    private String productImage; // Optional: primary product image URL/Path
}
