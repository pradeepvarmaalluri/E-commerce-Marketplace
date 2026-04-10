package com.ecommerce.reviewservice.dto;

import lombok.Data;

import java.util.Map;

@Data
public class ReviewStatsDto {
    private Long totalReviews;
    private Map<String, Long> reviewsByRating;
    private Map<Long, ProductRatingDto> productRatings;
    private Long reviewsThisMonth;
    private Long reviewsLastMonth;
}
