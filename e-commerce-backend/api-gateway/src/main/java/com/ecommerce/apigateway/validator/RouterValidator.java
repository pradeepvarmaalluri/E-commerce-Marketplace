package com.ecommerce.apigateway.validator;

import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;

import java.util.List;
import java.util.function.Predicate;

@Component
public class RouterValidator {

    private static final AntPathMatcher PATH_MATCHER = new AntPathMatcher();

    // Public endpoints (no auth)
    public static final List<String> openApiEndpoints = List.of(
            "/api/users/register",
            "/api/users/login",
            "/api/users/verify-otp",
            "/api/users/resend-otp",
            "/api/users/register/seller",
            "/api/products",
            "/api/products/*",
            "/api/products/*/recommendations",
            "/api/products/inventory/available",
            "/api/reviews/product/*/rating",
            "/api/payments/order/*/invoice/pdf"
    );

    // Role-based protected path prefixes
    private static final List<String> adminOnly = List.of(
            "/api/users/sellers/pending",
            "/api/users/seller/approve",
            "/api/orders/stats",
            "/api/payments/stats",
            "/api/notifications/stats",
            "/api/admin/discounts/**",
            "/api/users/export/pdf",
            "/api/orders/export/pdf"
    );

    private static final List<String> sellerAllowed = List.of(
            "/api/products/seller/**",
            "/api/products/export/csv",
            "/api/products/export/pdf",
            "/api/products/import/template",
            "/api/products/import/csv",
            "/api/orders/seller/**",
            "/api/payments/seller/**",
            "/api/returns/*/approve",
            "/api/returns/*/reject",
            "/api/returns/*/process",
            "/api/v1/messages/seller/**",
            "/api/analytics/seller/**"
    );

    private static final List<String> buyerAllowed = List.of(
            "/api/cart/**",
            "/api/products/cart/**",
            "/api/products/wishlist/**",
            "/api/orders/user/**",
            "/api/orders/from-cart",
            "/api/orders/has-purchased",
            "/api/products/personalized",
            "/api/orders/*/returns",
            "/api/payments/user/**",
            "/api/reviews/user/**",
            "/api/users/me/**",
            "/api/v1/messages/buyer/**",
            "/api/v1/messages/partners/**",
            "/api/v1/messages/conversation/**",
            "/api/v1/messages/unread"
    );

    public Predicate<ServerHttpRequest> isSecured = request ->
            openApiEndpoints.stream().noneMatch(p -> matches(p, request.getURI().getPath()));

    private boolean matches(String pattern, String path) {
        return PATH_MATCHER.match(pattern, path);
    }

    public boolean hasRequiredRole(ServerHttpRequest request, String userRole) {
        String path = request.getURI().getPath();
        String method = request.getMethod() != null ? request.getMethod().name() : "";

        // Admin-only endpoints
        if (adminOnly.stream().anyMatch(p -> matches(p, path))) {
            return "ADMIN".equals(userRole);
        }

        // Seller endpoints
        if (sellerAllowed.stream().anyMatch(p -> matches(p, path))) {
            return "SELLER".equals(userRole) || "ADMIN".equals(userRole);
        }

        // Buyer endpoints
        if (buyerAllowed.stream().anyMatch(p -> matches(p, path))) {
            return "BUYER".equals(userRole) || "SELLER".equals(userRole) || "ADMIN".equals(userRole);
        }

        // Discount/Coupon write operations restricted to ADMIN
        if ((matches("/api/discounts/**", path) || matches("/api/coupons/**", path))
                && !("GET".equalsIgnoreCase(method))) {
            return "ADMIN".equals(userRole);
        }

        // Default: any authenticated role
        return true;
    }
}
