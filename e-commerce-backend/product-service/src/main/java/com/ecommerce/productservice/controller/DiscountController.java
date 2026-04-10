package com.ecommerce.productservice.controller;

import com.ecommerce.productservice.dto.CouponDto;
import com.ecommerce.productservice.dto.DiscountDto;
import com.ecommerce.productservice.dto.CouponUsageRequestDto;
import com.ecommerce.productservice.service.DiscountService;
import com.ecommerce.productservice.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class DiscountController {

    private final DiscountService discountService;
    private final JwtUtil jwtUtil;

    // Discount endpoints
    @PostMapping("/discounts")
    public ResponseEntity<DiscountDto> createDiscount(@RequestHeader("Authorization") String authorization,
                                                      @Valid @RequestBody DiscountDto discountDto) {
        ensureAdmin(authorization);
        DiscountDto createdDiscount = discountService.createDiscount(discountDto);
        return new ResponseEntity<>(createdDiscount, HttpStatus.CREATED);
    }

    @GetMapping("/discounts")
    public ResponseEntity<List<DiscountDto>> getAllDiscounts() {
        List<DiscountDto> discounts = discountService.getAllDiscounts();
        return ResponseEntity.ok(discounts);
    }

    @GetMapping("/discounts/{id}")
    public ResponseEntity<DiscountDto> getDiscountById(@PathVariable Long id) {
        DiscountDto discount = discountService.getDiscountById(id);
        return ResponseEntity.ok(discount);
    }

    @PutMapping("/discounts/{id}")
    public ResponseEntity<DiscountDto> updateDiscount(@RequestHeader("Authorization") String authorization,
                                                      @PathVariable Long id, @Valid @RequestBody DiscountDto discountDto) {
        ensureAdmin(authorization);
        DiscountDto updatedDiscount = discountService.updateDiscount(id, discountDto);
        return ResponseEntity.ok(updatedDiscount);
    }

    @DeleteMapping("/discounts/{id}")
    public ResponseEntity<Void> deleteDiscount(@RequestHeader("Authorization") String authorization,
                                               @PathVariable Long id) {
        ensureAdmin(authorization);
        discountService.deleteDiscount(id);
        return ResponseEntity.noContent().build();
    }

    // Coupon endpoints
    @PostMapping("/coupons")
    public ResponseEntity<CouponDto> createCoupon(@RequestHeader("Authorization") String authorization,
                                                  @Valid @RequestBody CouponDto couponDto) {
        ensureAdmin(authorization);
        CouponDto createdCoupon = discountService.createCoupon(couponDto);
        return new ResponseEntity<>(createdCoupon, HttpStatus.CREATED);
    }

    @GetMapping("/coupons")
    public ResponseEntity<List<CouponDto>> getAllCoupons() {
        List<CouponDto> coupons = discountService.getAllCoupons();
        return ResponseEntity.ok(coupons);
    }

    @GetMapping("/coupons/{id}")
    public ResponseEntity<CouponDto> getCouponById(@PathVariable Long id) {
        CouponDto coupon = discountService.getCouponById(id);
        return ResponseEntity.ok(coupon);
    }

    @GetMapping("/coupons/{code}")
    public ResponseEntity<CouponDto> getCouponByCode(@PathVariable String code) {
        CouponDto coupon = discountService.getCouponByCode(code);
        return ResponseEntity.ok(coupon);
    }

    @PutMapping("/coupons/{id}")
    public ResponseEntity<CouponDto> updateCoupon(@RequestHeader("Authorization") String authorization,
                                                  @PathVariable Long id, @Valid @RequestBody CouponDto couponDto) {
        ensureAdmin(authorization);
        CouponDto updatedCoupon = discountService.updateCoupon(id, couponDto);
        return ResponseEntity.ok(updatedCoupon);
    }

    @DeleteMapping("/coupons/{id}")
    public ResponseEntity<Void> deleteCoupon(@RequestHeader("Authorization") String authorization,
                                             @PathVariable Long id) {
        ensureAdmin(authorization);
        discountService.deleteCoupon(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/coupons/{id}/activate")
    public ResponseEntity<CouponDto> activateCoupon(@RequestHeader("Authorization") String authorization,
                                                    @PathVariable Long id) {
        ensureAdmin(authorization);
        CouponDto activatedCoupon = discountService.activateCoupon(id);
        return ResponseEntity.ok(activatedCoupon);
    }

    @PostMapping("/coupons/{id}/deactivate")
    public ResponseEntity<CouponDto> deactivateCoupon(@RequestHeader("Authorization") String authorization,
                                                      @PathVariable Long id) {
        ensureAdmin(authorization);
        CouponDto deactivatedCoupon = discountService.deactivateCoupon(id);
        return ResponseEntity.ok(deactivatedCoupon);
    }

    @GetMapping("/discounts/{id}/analytics")
    public ResponseEntity<com.ecommerce.productservice.dto.DiscountAnalyticsDto> getDiscountAnalytics(@PathVariable Long id) {
        com.ecommerce.productservice.dto.DiscountAnalyticsDto analytics = discountService.getDiscountAnalytics(id);
        return ResponseEntity.ok(analytics);
    }

    @PostMapping("/coupons/{code}/usages")
    public ResponseEntity<Void> recordCouponUsage(@PathVariable String code, @RequestBody CouponUsageRequestDto request) {
        discountService.recordCouponUsage(code, request);
        return ResponseEntity.accepted().build();
    }

    private void ensureAdmin(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new IllegalArgumentException("Missing or invalid Authorization header");
        }
        String token = authorizationHeader.substring(7);
        String role = jwtUtil.getUserRole(token);
        if (role == null || !("ADMIN".equalsIgnoreCase(role) || "ROLE_ADMIN".equalsIgnoreCase(role))) {
            throw new IllegalArgumentException("Admin privileges required");
        }
    }
}
