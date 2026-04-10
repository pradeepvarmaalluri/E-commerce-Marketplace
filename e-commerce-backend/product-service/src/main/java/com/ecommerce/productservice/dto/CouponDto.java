package com.ecommerce.productservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.validation.constraints.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CouponDto {
    private Long id;
    @NotBlank(message = "Coupon code is required")
    private String code;
    @NotNull(message = "Associated discount is required")
    private DiscountDto discount;
    @PositiveOrZero(message = "Max usage total cannot be negative")
    private Integer maxUsageTotal;
    @PositiveOrZero(message = "Max usage per user cannot be negative")
    private Integer maxUsagePerUser;
    private int usageCount;
    private boolean isActive;
}
