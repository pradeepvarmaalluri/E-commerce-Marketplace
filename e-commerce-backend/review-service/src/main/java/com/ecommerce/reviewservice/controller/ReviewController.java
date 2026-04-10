package com.ecommerce.reviewservice.controller;

import com.ecommerce.reviewservice.dto.*;
import com.ecommerce.reviewservice.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpHeaders;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;

import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @PostMapping
    public ResponseEntity<ApiResponse<ReviewDto>> createReview(@Valid @RequestBody ReviewDto reviewDto) {
        ReviewDto createdReview = reviewService.createReview(reviewDto);
        ApiResponse<ReviewDto> response = new ApiResponse<>(true, "Review created successfully.", createdReview);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ReviewDto>>> getReviewsByProductId(@RequestParam Long productId) {
        List<ReviewDto> reviews = reviewService.getReviewsByProductId(productId);
        ApiResponse<List<ReviewDto>> response = new ApiResponse<>(true, "Reviews retrieved successfully.", reviews);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/export/csv")
    public ResponseEntity<String> exportReviewsToCsv() {
        String csvData = reviewService.exportReviewsToCsv();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.TEXT_PLAIN);
        headers.setContentDispositionFormData("attachment", "reviews.csv");
        return ResponseEntity.ok().headers(headers).body(csvData);
    }

    // Product rating statistics
    @GetMapping("/product/{productId}/rating")
    public ResponseEntity<ApiResponse<ProductRatingDto>> getProductRating(@PathVariable Long productId) {
        ProductRatingDto rating = reviewService.getProductRating(productId);
        ApiResponse<ProductRatingDto> response = new ApiResponse<>(true, "Product rating retrieved successfully.", rating);
        return ResponseEntity.ok(response);
    }

    // Review statistics
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<ReviewStatsDto>> getReviewStats() {
        ReviewStatsDto stats = reviewService.getReviewStats();
        ApiResponse<ReviewStatsDto> response = new ApiResponse<>(true, "Review statistics retrieved successfully.", stats);
        return ResponseEntity.ok(response);
    }

    // User review management
    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<ReviewDto>>> getReviewsByUser(@PathVariable Long userId) {
        List<ReviewDto> reviews = reviewService.getReviewsByUser(userId);
        ApiResponse<List<ReviewDto>> response = new ApiResponse<>(true, "User reviews retrieved successfully.", reviews);
        return ResponseEntity.ok(response);
    }

    @Value("${jwt.secret}")
    private String secret;

    private Long extractUserId(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            throw new RuntimeException("Missing or invalid Authorization header");
        }
        String token = authorization.substring(7);
        Claims claims = Jwts.parserBuilder().setSigningKey(Keys.hmacShaKeyFor(secret.getBytes())).build().parseClaimsJws(token).getBody();
        Object id = claims.get("id");
        return id instanceof Number n ? n.longValue() : Long.parseLong(String.valueOf(id));
    }

    @PutMapping("/{reviewId}")
    public ResponseEntity<ApiResponse<ReviewDto>> updateReview(
            @PathVariable Long reviewId,
            @Valid @RequestBody ReviewDto reviewDto,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long userId = extractUserId(authorization);
        ReviewDto updatedReview = reviewService.updateReview(reviewId, reviewDto, userId);
        ApiResponse<ReviewDto> response = new ApiResponse<>(true, "Review updated successfully.", updatedReview);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{reviewId}")
    public ResponseEntity<ApiResponse<Void>> deleteReview(
            @PathVariable Long reviewId,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long userId = extractUserId(authorization);
        reviewService.deleteReview(reviewId, userId);
        ApiResponse<Void> response = new ApiResponse<>(true, "Review deleted successfully.", null);
        return ResponseEntity.ok(response);
    }

    // Check if user can review product
    @GetMapping("/can-review")
    public ResponseEntity<ApiResponse<Boolean>> canUserReview(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @RequestParam Long productId) {
        Long userId = extractUserId(authorization);
        boolean canReview = reviewService.canUserReview(userId, productId);
        ApiResponse<Boolean> response = new ApiResponse<>(true, "Review eligibility checked successfully.", canReview);
        return ResponseEntity.ok(response);
    }
}
