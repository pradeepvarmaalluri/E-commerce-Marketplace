package com.ecommerce.productservice.controller;

import com.ecommerce.productservice.dto.ApplyCouponRequestDto;
import com.ecommerce.productservice.dto.CartDto;
import com.ecommerce.productservice.service.CartService;
import com.ecommerce.productservice.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;
    private final JwtUtil jwtUtil;

    @PostMapping("/apply-coupon")
    public ResponseEntity<CartDto> applyCoupon(@RequestHeader("Authorization") String authorization, @RequestBody ApplyCouponRequestDto request) {
        Long userId = extractUserId(authorization);
        CartDto cart = cartService.applyCouponToCart(userId, request.getCouponCode());
        return ResponseEntity.ok(cart);
    }

    @DeleteMapping("/remove-coupon")
    public ResponseEntity<CartDto> removeCoupon(@RequestHeader("Authorization") String authorization) {
        Long userId = extractUserId(authorization);
        CartDto cart = cartService.removeCouponFromCart(userId);
        return ResponseEntity.ok(cart);
    }

    private Long extractUserId(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new IllegalArgumentException("Missing or invalid Authorization header");
        }
        String token = authorizationHeader.substring(7);
        Long id = jwtUtil.getUserId(token);
        if (id == null) {
            throw new IllegalArgumentException("Invalid token: user id missing");
        }
        return id;
    }
}
