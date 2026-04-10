package com.ecommerce.productservice.dto;

import com.ecommerce.productservice.entity.Discount;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import jakarta.validation.constraints.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DiscountDto {
    private Long id;
    @NotBlank(message = "Discount code is required")
    private String code;
    private String description;
    @NotNull(message = "Discount type is required")
    private Discount.DiscountType type;
    @NotNull(message = "Discount value is required")
    @DecimalMin(value = "0.01", message = "Discount value must be positive")
    private BigDecimal value;
    @DecimalMin(value = "0.00", message = "Minimum purchase must be zero or positive")
    private BigDecimal minPurchaseAmount;
    @NotNull(message = "Start date is required")
    private LocalDateTime startDate;
    @NotNull(message = "End date is required")
    private LocalDateTime endDate;
    private boolean isActive;
}
