package com.ecommerce.productservice.dto;

import lombok.Data;

@Data
public class CouponUsageRequestDto {
    private Long userId;
    private Long orderId;
}


