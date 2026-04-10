package com.ecommerce.orderservice.controller;

import com.ecommerce.orderservice.dto.ApiResponse;
import com.ecommerce.orderservice.dto.ReturnActionResponse;
import com.ecommerce.orderservice.dto.ReturnCreateRequest;
import com.ecommerce.orderservice.dto.ReturnProcessRequest;
import com.ecommerce.orderservice.dto.ReturnRequestDto;
import com.ecommerce.orderservice.service.ReturnService;
import com.ecommerce.orderservice.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ReturnController {

    private final ReturnService returnService;
    private final JwtUtil jwtUtil;
    @GetMapping("/returns/seller")
    public ResponseEntity<ApiResponse<Page<ReturnRequestDto>>> getSellerReturns(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "requestedAt") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir,
            @RequestParam(required = false) String status) {
        Long sellerId = extractUserId(authorization);
        Page<com.ecommerce.orderservice.entity.ReturnRequest> pageResult = returnService.getSellerReturns(sellerId, page, size, sortBy, sortDir, status);
        
        // Convert entities to DTOs to avoid circular reference
        Page<ReturnRequestDto> dtoPage = pageResult.map(ReturnRequestDto::fromEntity);
        
        return ResponseEntity.ok(new ApiResponse<>(true, "Seller returns retrieved successfully.", dtoPage));
    }

    @PostMapping("/orders/{id}/returns")
    public ResponseEntity<ApiResponse<ReturnActionResponse>> requestReturn(
            @PathVariable("id") Long orderId,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @Valid @RequestBody ReturnCreateRequest request) {
        Long buyerId = extractUserId(authorization);
        ReturnActionResponse resp = returnService.requestReturn(orderId, buyerId, request);
        return ResponseEntity.ok(new ApiResponse<>(true, "Return requested", resp));
    }

    @PutMapping("/returns/{id}/approve")
    public ResponseEntity<ApiResponse<ReturnActionResponse>> approve(
            @PathVariable("id") Long returnRequestId,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long sellerId = extractUserId(authorization);
        ReturnActionResponse resp = returnService.approve(returnRequestId, sellerId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Return approved", resp));
    }

    @PutMapping("/returns/{id}/reject")
    public ResponseEntity<ApiResponse<ReturnActionResponse>> reject(
            @PathVariable("id") Long returnRequestId,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @RequestParam("reason") String reason) {
        Long sellerId = extractUserId(authorization);
        ReturnActionResponse resp = returnService.reject(returnRequestId, sellerId, reason);
        return ResponseEntity.ok(new ApiResponse<>(true, "Return rejected", resp));
    }

    @PutMapping("/returns/{id}/process")
    public ResponseEntity<ApiResponse<ReturnActionResponse>> process(
            @PathVariable("id") Long returnRequestId,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @Valid @RequestBody ReturnProcessRequest request) {
        Long sellerId = extractUserId(authorization);
        ReturnActionResponse resp = returnService.process(returnRequestId, sellerId, request);
        return ResponseEntity.ok(new ApiResponse<>(true, "Return processed", resp));
    }

    private Long extractUserId(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            throw new RuntimeException("Missing or invalid Authorization header");
        }
        String token = authorization.substring(7);
        Long id = jwtUtil.getUserId(token);
        if (id == null) throw new RuntimeException("User id not present in token");
        return id;
    }
}


