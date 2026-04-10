package com.ecommerce.productservice.dto;

import com.ecommerce.productservice.entity.Coupon;
import com.ecommerce.productservice.entity.Discount;

public class DtoMapper {

    public static DiscountDto toDiscountDto(Discount discount) {
        return DiscountDto.builder()
                .id(discount.getId())
                .code(discount.getCode())
                .description(discount.getDescription())
                .type(discount.getType())
                .value(discount.getValue())
                .minPurchaseAmount(discount.getMinPurchaseAmount())
                .startDate(discount.getStartDate())
                .endDate(discount.getEndDate())
                .isActive(discount.isActive())
                .build();
    }

    public static Discount toDiscount(DiscountDto dto) {
        return Discount.builder()
                .id(dto.getId())
                .code(dto.getCode())
                .description(dto.getDescription())
                .type(dto.getType())
                .value(dto.getValue())
                .minPurchaseAmount(dto.getMinPurchaseAmount())
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .isActive(dto.isActive())
                .build();
    }

    public static CouponDto toCouponDto(Coupon coupon) {
        return CouponDto.builder()
                .id(coupon.getId())
                .code(coupon.getCode())
                .discount(toDiscountDto(coupon.getDiscount()))
                .maxUsageTotal(coupon.getMaxUsageTotal())
                .maxUsagePerUser(coupon.getMaxUsagePerUser())
                .usageCount(coupon.getUsageCount())
                .isActive(coupon.isActive())
                .build();
    }

    public static Coupon toCoupon(CouponDto dto) {
        return Coupon.builder()
                .id(dto.getId())
                .code(dto.getCode())
                .maxUsageTotal(dto.getMaxUsageTotal())
                .maxUsagePerUser(dto.getMaxUsagePerUser())
                .usageCount(dto.getUsageCount())
                .active(dto.isActive())
                .build();
    }
}
