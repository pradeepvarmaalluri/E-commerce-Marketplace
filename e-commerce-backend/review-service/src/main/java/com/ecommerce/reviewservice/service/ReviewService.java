package com.ecommerce.reviewservice.service;

import com.ecommerce.reviewservice.dto.*;
import com.ecommerce.reviewservice.entity.Review;
import com.ecommerce.reviewservice.exception.ReviewException;
import com.ecommerce.reviewservice.repository.ReviewRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Slf4j
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;
    
    @Autowired
    private JdbcTemplate jdbcTemplate;


    public ReviewDto createReview(ReviewDto reviewDto) {
        log.info("Creating review for product id: {} by user id: {}", reviewDto.getProductId(), reviewDto.getUserId());
        
        // Check if user has already reviewed this product
        boolean hasReviewed = reviewRepository.existsByUserIdAndProductId(reviewDto.getUserId(), reviewDto.getProductId());
        if (hasReviewed) {
            log.warn("User {} has already reviewed product {}", reviewDto.getUserId(), reviewDto.getProductId());
            throw new ReviewException("User has already reviewed this product. Only one review per product is allowed.");
        }
        
        boolean hasPurchased = verifyPurchase(reviewDto.getUserId(), reviewDto.getProductId());
        if (!hasPurchased) {
            log.warn("User {} has not purchased product {}", reviewDto.getUserId(), reviewDto.getProductId());
            throw new ReviewException("User has not purchased this product.");
        }

        Review review = toEntity(reviewDto);
        review.setReviewDate(LocalDateTime.now());
        Review savedReview = reviewRepository.save(review);
        log.info("Review created successfully with id: {}", savedReview.getId());
        return toDto(savedReview);
    }

    public List<ReviewDto> getReviewsByProductId(Long productId) {
        log.info("Fetching reviews for product id: {}", productId);
        return reviewRepository.findByProductId(productId).stream().map(this::toDto).collect(Collectors.toList());
    }

    public String exportReviewsToCsv() {
        log.info("Exporting all reviews to CSV");
        List<Review> reviews = reviewRepository.findAll();
        return convertReviewsToCsv(reviews);
    }

    private String convertReviewsToCsv(List<Review> reviews) {
        StringWriter stringWriter = new StringWriter();
        PrintWriter printWriter = new PrintWriter(stringWriter);

        // Write header
        printWriter.println("ID,ProductID,UserID,Rating,Comment,ReviewDate");

        // Write data
        for (Review review : reviews) {
            printWriter.printf("%d,%d,%d,%d,%s,%s%n",
                    review.getId(),
                    review.getProductId(),
                    review.getUserId(),
                    review.getRating(),
                    review.getComment(),
                    review.getReviewDate().toString());
        }
        return stringWriter.toString();
    }

    // Product rating statistics
    public ProductRatingDto getProductRating(Long productId) {
        log.info("Fetching rating statistics for product id: {}", productId);
        List<Review> reviews = reviewRepository.findByProductId(productId);
        
        if (reviews.isEmpty()) {
            ProductRatingDto emptyRating = new ProductRatingDto();
            emptyRating.setProductId(productId);
            emptyRating.setAverageRating(BigDecimal.ZERO);
            emptyRating.setTotalReviews(0L);
            emptyRating.setRating1Count(0L);
            emptyRating.setRating2Count(0L);
            emptyRating.setRating3Count(0L);
            emptyRating.setRating4Count(0L);
            emptyRating.setRating5Count(0L);
            return emptyRating;
        }

        ProductRatingDto rating = new ProductRatingDto();
        rating.setProductId(productId);
        rating.setTotalReviews((long) reviews.size());

        // Calculate average rating
        double averageRating = reviews.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);
        rating.setAverageRating(BigDecimal.valueOf(averageRating).setScale(2, RoundingMode.HALF_UP));

        // Count ratings by star
        Map<Integer, Long> ratingCounts = reviews.stream()
                .collect(Collectors.groupingBy(Review::getRating, Collectors.counting()));

        rating.setRating1Count(ratingCounts.getOrDefault(1, 0L));
        rating.setRating2Count(ratingCounts.getOrDefault(2, 0L));
        rating.setRating3Count(ratingCounts.getOrDefault(3, 0L));
        rating.setRating4Count(ratingCounts.getOrDefault(4, 0L));
        rating.setRating5Count(ratingCounts.getOrDefault(5, 0L));

        return rating;
    }

    // Review statistics
    public ReviewStatsDto getReviewStats() {
        log.info("Fetching review statistics");
        List<Review> allReviews = reviewRepository.findAll();

        ReviewStatsDto stats = new ReviewStatsDto();
        stats.setTotalReviews((long) allReviews.size());

        // Reviews by rating
        Map<String, Long> reviewsByRating = allReviews.stream()
                .collect(Collectors.groupingBy(
                    review -> String.valueOf(review.getRating()),
                    Collectors.counting()
                ));
        stats.setReviewsByRating(reviewsByRating);

        // Product ratings
        Map<Long, ProductRatingDto> productRatings = allReviews.stream()
                .map(Review::getProductId)
                .distinct()
                .collect(Collectors.toMap(
                    productId -> productId,
                    this::getProductRating
                ));
        stats.setProductRatings(productRatings);

        // Monthly statistics
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime thisMonthStart = now.withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
        LocalDateTime lastMonthStart = thisMonthStart.minusMonths(1);

        long reviewsThisMonth = allReviews.stream()
                .filter(review -> review.getReviewDate().isAfter(thisMonthStart))
                .count();
        stats.setReviewsThisMonth(reviewsThisMonth);

        long reviewsLastMonth = allReviews.stream()
                .filter(review -> review.getReviewDate().isAfter(lastMonthStart) && 
                                 review.getReviewDate().isBefore(thisMonthStart))
                .count();
        stats.setReviewsLastMonth(reviewsLastMonth);

        return stats;
    }

    // Update review
    public ReviewDto updateReview(Long reviewId, ReviewDto reviewDto, Long userId) {
        log.info("Updating review id: {} by user: {}", reviewId, userId);
        
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ReviewException("Review not found with id: " + reviewId));

        if (!review.getUserId().equals(userId)) {
            throw new ReviewException("Unauthorized: Review does not belong to user");
        }

        review.setRating(reviewDto.getRating());
        review.setComment(reviewDto.getComment());
        review.setReviewDate(LocalDateTime.now());

        Review savedReview = reviewRepository.save(review);
        log.info("Review updated successfully");
        return toDto(savedReview);
    }

    // Delete review
    public void deleteReview(Long reviewId, Long userId) {
        log.info("Deleting review id: {} by user: {}", reviewId, userId);
        
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ReviewException("Review not found with id: " + reviewId));

        if (!review.getUserId().equals(userId)) {
            throw new ReviewException("Unauthorized: Review does not belong to user");
        }

        reviewRepository.delete(review);
        log.info("Review deleted successfully");
    }

    // Get reviews by user
    public List<ReviewDto> getReviewsByUser(Long userId) {
        log.info("Fetching reviews for user id: {}", userId);
        return reviewRepository.findByUserIdOrderByReviewDateDesc(userId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    // Check if user can review product
    public boolean canUserReview(Long userId, Long productId) {
        log.info("Checking if user {} can review product {}", userId, productId);
        
        // Check if user has already reviewed this product
        boolean hasReviewed = reviewRepository.existsByUserIdAndProductId(userId, productId);
        if (hasReviewed) {
            return false;
        }

        // Check if user has purchased this product
        return verifyPurchase(userId, productId);
    }

    private boolean verifyPurchase(Long userId, Long productId) {
        log.info("Verifying purchase for user id: {} and product id: {}", userId, productId);
        String sql = "SELECT COUNT(*) FROM order_item oi JOIN orders o ON oi.order_id = o.id WHERE o.user_id = ? AND oi.product_id = ? AND o.status IN ('DELIVERED','CONFIRMED','SHIPPED')";
        Integer count = jdbcTemplate.queryForObject(sql, Integer.class, userId, productId);
        return count != null && count > 0;
    }

    private ReviewDto toDto(Review review) {
        ReviewDto dto = new ReviewDto();
        dto.setId(review.getId());
        dto.setProductId(review.getProductId());
        dto.setUserId(review.getUserId());
        dto.setRating(review.getRating());
        dto.setComment(review.getComment());
        dto.setReviewDate(review.getReviewDate());
        return dto;
    }

    private Review toEntity(ReviewDto dto) {
        Review review = new Review();
        review.setProductId(dto.getProductId());
        review.setUserId(dto.getUserId());
        review.setRating(dto.getRating());
        review.setComment(dto.getComment());
        return review;
    }
}
