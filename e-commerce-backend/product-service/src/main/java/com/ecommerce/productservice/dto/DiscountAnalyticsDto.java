package com.ecommerce.productservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DiscountAnalyticsDto {
    private Long discountId;
    private String discountCode;
    private long totalUsage;
    private BigDecimal totalDiscountAmount;
}
