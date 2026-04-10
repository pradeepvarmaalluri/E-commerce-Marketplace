package com.ecommerce.apigateway.config;

import com.ecommerce.apigateway.filter.AuthenticationFilter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayConfig {

    @Autowired
    private AuthenticationFilter filter;

    @Bean
    public RouteLocator routes(RouteLocatorBuilder builder) {
        return builder.routes()
                // User Service - Authentication and user management
                .route("user-service", r -> r.path("/api/users/**")
                        .filters(f -> f.filter(filter))
                        .uri("http://localhost:8081"))
                
                // Product Service - Product management, categories, discounts, coupons, cart
                .route("product-service", r -> r.path("/api/products/**", "/api/categories/**", "/api/discounts/**", "/api/coupons/**", "/api/cart/**", "/api/admin/discounts/**")
                        .filters(f -> f.filter(filter))
                        .uri("lb://product-service"))
                
                // Order Service - Order management, tracking, and returns
                .route("order-service", r -> r.path("/api/orders/**", "/api/returns/**", "/api/analytics/**")
                        .filters(f -> f.filter(filter))
                        .uri("lb://order-service"))
                
                // Payment Service - Payment processing and invoices
                .route("payment-service", r -> r.path("/api/payments/**")
                        .filters(f -> f.filter(filter))
                        .uri("lb://payment-service"))
                
                // Review Service - Product reviews and ratings
                .route("review-service", r -> r.path("/api/reviews/**")
                        .filters(f -> f.filter(filter))
                        .uri("lb://review-service"))
                
                // Notification Service - Email notifications
                .route("notification-service", r -> r.path("/api/notifications/**")
                        .filters(f -> f.filter(filter))
                        .uri("lb://notification-service"))
                
                // Health check endpoint
                .route("health-check", r -> r.path("/health")
                        .uri("http://localhost:8080"))
                
                .build();
    }
}
