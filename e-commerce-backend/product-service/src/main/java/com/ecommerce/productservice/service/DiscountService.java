package com.ecommerce.productservice.service;

import com.ecommerce.productservice.dto.CouponDto;
import com.ecommerce.productservice.dto.DiscountAnalyticsDto;
import com.ecommerce.productservice.dto.DiscountDto;
import com.ecommerce.productservice.dto.CouponUsageRequestDto;
import com.ecommerce.productservice.dto.DiscountAnalyticsFilterDto;

import java.math.BigDecimal;
import java.util.List;

public interface DiscountService {

    DiscountDto createDiscount(DiscountDto discountDto);

    List<DiscountDto> getAllDiscounts();

    DiscountDto getDiscountById(Long id);

    DiscountDto updateDiscount(Long id, DiscountDto discountDto);

    void deleteDiscount(Long id);

    CouponDto createCoupon(CouponDto couponDto);

    List<CouponDto> getAllCoupons();

    CouponDto getCouponById(Long id);

    CouponDto getCouponByCode(String code);

    CouponDto updateCoupon(Long id, CouponDto couponDto);

    void deleteCoupon(Long id);

    CouponDto activateCoupon(Long id);

    CouponDto deactivateCoupon(Long id);

    BigDecimal applyCoupon(String couponCode, Long userId, BigDecimal cartTotal);

    DiscountAnalyticsDto getDiscountAnalytics(Long discountId);

    void recordCouponUsage(String couponCode, CouponUsageRequestDto request);

    // Admin analytics with optional date range
    DiscountAnalyticsDto getDiscountAnalytics(Long discountId, DiscountAnalyticsFilterDto filter);

    // Admin management helpers
    DiscountDto activateDiscount(Long id);
    DiscountDto deactivateDiscount(Long id);
}
