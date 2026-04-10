package com.ecommerce.productservice.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class DiscountAnalyticsFilterDto {
    private LocalDateTime from;
    private LocalDateTime to;
}


