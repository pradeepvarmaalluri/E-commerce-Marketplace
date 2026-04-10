package com.ecommerce.productservice.controller;

import com.ecommerce.productservice.dto.DiscountAnalyticsDto;
import com.ecommerce.productservice.dto.DiscountAnalyticsFilterDto;
import com.ecommerce.productservice.dto.DiscountDto;
import com.ecommerce.productservice.service.DiscountService;
import com.ecommerce.productservice.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/discounts")
@RequiredArgsConstructor
public class AdminDiscountController {

    private final DiscountService discountService;
    private final JwtUtil jwtUtil;

    @PostMapping("/{id}/activate")
    public ResponseEntity<DiscountDto> activate(@PathVariable Long id, @RequestHeader("Authorization") String authorization) {
        ensureAdmin(authorization);
        return ResponseEntity.ok(discountService.activateDiscount(id));
    }

    @PostMapping("/{id}/deactivate")
    public ResponseEntity<DiscountDto> deactivate(@PathVariable Long id, @RequestHeader("Authorization") String authorization) {
        ensureAdmin(authorization);
        return ResponseEntity.ok(discountService.deactivateDiscount(id));
    }

    @PostMapping("/{id}/analytics")
    public ResponseEntity<DiscountAnalyticsDto> analytics(@PathVariable Long id,
                                                          @RequestBody(required = false) DiscountAnalyticsFilterDto filter,
                                                          @RequestHeader("Authorization") String authorization) {
        ensureAdmin(authorization);
        return ResponseEntity.ok(discountService.getDiscountAnalytics(id, filter));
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


