package com.ecommerce.orderservice.controller;

import com.ecommerce.orderservice.dto.*;
import com.ecommerce.orderservice.entity.Order;
import com.ecommerce.orderservice.service.OrderService;
import com.ecommerce.orderservice.specification.OrderSpecification;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.ecommerce.orderservice.util.JwtUtil;

import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @Autowired
    private JwtUtil jwtUtil;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<OrderDto>>> getAllOrders(
            @RequestParam(required = false) Long userId,
            Pageable pageable) {
        Page<OrderDto> orders = orderService.getAllOrders(OrderSpecification.hasUserId(userId), pageable);
        ApiResponse<Page<OrderDto>> response = new ApiResponse<>(true, "Orders retrieved successfully.", orders);
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<ApiResponse<OrderDto>> createOrder(@Valid @RequestBody OrderDto orderDto, @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long userId = extractUserId(authorization);
        orderDto.setUserId(userId);
        OrderDto createdOrder = orderService.createOrder(orderDto);
        ApiResponse<OrderDto> response = new ApiResponse<>(true, "Order created successfully.", createdOrder);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/from-cart")
    public ResponseEntity<ApiResponse<OrderDto>> createOrderFromCart(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @RequestParam(required = false) String shippingAddress) {
        Long userId = extractUserId(authorization);
        OrderDto createdOrder = orderService.createOrderFromCart(userId, shippingAddress);
        ApiResponse<OrderDto> response = new ApiResponse<>(true, "Order created successfully from cart.", createdOrder);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrderDto>> getOrderById(@PathVariable Long id) {
        OrderDto order = orderService.getOrderById(id);
        ApiResponse<OrderDto> response = new ApiResponse<>(true, "Order retrieved successfully.", order);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<OrderDto>> updateOrderStatus(
            @PathVariable Long id, 
            @Valid @RequestBody OrderStatusUpdateRequest request) {
        OrderDto updatedOrder = orderService.updateOrderStatus(id, request);
        ApiResponse<OrderDto> response = new ApiResponse<>(true, "Order status updated successfully.", updatedOrder);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/has-purchased")
    public ResponseEntity<Boolean> hasPurchased(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization, @RequestParam Long productId) {
        Long userId = extractUserId(authorization);
        boolean hasPurchased = orderService.hasPurchased(userId, productId);
        return ResponseEntity.ok(hasPurchased);
    }

    private Long extractUserId(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new RuntimeException("Missing or invalid Authorization header");
        }
        String token = authorizationHeader.substring(7);
        Long id = jwtUtil.getUserId(token);
        if (id == null) throw new RuntimeException("Invalid token: user id missing");
        return id;
    }

    @GetMapping("/export/csv")
    public ResponseEntity<String> exportOrdersToCsv() {
        String csvData = orderService.exportOrdersToCsv();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.TEXT_PLAIN);
        headers.setContentDispositionFormData("attachment", "orders.csv");
        return ResponseEntity.ok().headers(headers).body(csvData);
    }

    // Order tracking endpoints
    @GetMapping("/{id}/tracking")
    public ResponseEntity<ApiResponse<OrderTrackingDto>> getOrderTracking(@PathVariable Long id) {
        OrderTrackingDto tracking = orderService.getOrderTracking(id);
        ApiResponse<OrderTrackingDto> response = new ApiResponse<>(true, "Order tracking retrieved successfully.", tracking);
        return ResponseEntity.ok(response);
    }

    // User order history
    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<OrderDto>>> getOrdersByUser(@PathVariable Long userId) {
        List<OrderDto> orders = orderService.getOrdersByUser(userId);
        ApiResponse<List<OrderDto>> response = new ApiResponse<>(true, "User orders retrieved successfully.", orders);
        return ResponseEntity.ok(response);
    }

    // Seller order management
    @GetMapping("/seller/{sellerId}")
    public ResponseEntity<ApiResponse<List<OrderDto>>> getOrdersBySeller(@PathVariable Long sellerId) {
        List<OrderDto> orders = orderService.getOrdersBySeller(sellerId);
        ApiResponse<List<OrderDto>> response = new ApiResponse<>(true, "Seller orders retrieved successfully.", orders);
        return ResponseEntity.ok(response);
    }

    // Order statistics
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<OrderStatsDto>> getOrderStats() {
        OrderStatsDto stats = orderService.getOrderStats();
        ApiResponse<OrderStatsDto> response = new ApiResponse<>(true, "Order statistics retrieved successfully.", stats);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/seller/{sellerId}/stats")
    public ResponseEntity<ApiResponse<OrderStatsDto>> getOrderStatsForSeller(@PathVariable Long sellerId) {
        OrderStatsDto stats = orderService.getOrderStatsForSeller(sellerId);
        ApiResponse<OrderStatsDto> response = new ApiResponse<>(true, "Seller order statistics retrieved successfully.", stats);
        return ResponseEntity.ok(response);
    }

    // Order cancellation
    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<Void>> cancelOrder(
            @PathVariable Long id,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long userId = extractUserId(authorization);
        orderService.cancelOrder(id, userId);
        ApiResponse<Void> response = new ApiResponse<>(true, "Order cancelled successfully.", null);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/export/pdf")
    public ResponseEntity<byte[]> exportOrdersToPdf() {
        byte[] pdfData = orderService.exportOrdersToPdf();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "orders_report.pdf");
        return ResponseEntity.ok().headers(headers).body(pdfData);
    }

}
