package com.ecommerce.reviewservice.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProductRatingDto {
    private Long productId;
    private BigDecimal averageRating;
    private Long totalReviews;
    private Long rating1Count;
    private Long rating2Count;
    private Long rating3Count;
    private Long rating4Count;
    private Long rating5Count;
}
