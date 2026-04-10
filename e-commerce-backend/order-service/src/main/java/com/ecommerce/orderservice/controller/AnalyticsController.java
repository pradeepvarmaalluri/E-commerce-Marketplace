package com.ecommerce.orderservice.controller;

import com.ecommerce.orderservice.service.AnalyticsService;
import com.ecommerce.orderservice.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import jakarta.servlet.http.HttpServletRequest;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
@lombok.extern.slf4j.Slf4j
public class AnalyticsController {

    private final AnalyticsService analyticsService;
    private final JwtUtil jwtUtil;

    @GetMapping("/seller/overview")
    public ResponseEntity<Map<String, Object>> sellerOverview(
            @RequestParam(required = false) Long sellerId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        if (from.isAfter(to)) { LocalDate tmp = from; from = to; to = tmp; }
        Long authSellerId = getAuthenticatedUserId();
        requireRole("SELLER");
        Long effectiveSellerId = (sellerId != null && sellerId.equals(authSellerId)) ? sellerId : authSellerId;
        return ResponseEntity.ok(analyticsService.getSellerOverview(effectiveSellerId, from, to));
    }

    @GetMapping("/seller/timeseries")
    public ResponseEntity<java.util.List<java.util.Map<String, Object>>> sellerTimeseries(
            @RequestParam(required = false) Long sellerId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        if (from.isAfter(to)) { LocalDate tmp = from; from = to; to = tmp; }
        Long authSellerId = getAuthenticatedUserId();
        requireRole("SELLER");
        Long effectiveSellerId = (sellerId != null && sellerId.equals(authSellerId)) ? sellerId : authSellerId;
        return ResponseEntity.ok(analyticsService.getTimeseriesForSeller(effectiveSellerId, from, to));
    }

    @GetMapping("/admin/overview")
    public ResponseEntity<Map<String, Object>> adminOverview(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) Long sellerId,
            @RequestParam(required = false) Long categoryId
    ) {
        requireRole("ADMIN");
        return ResponseEntity.ok(analyticsService.getAdminOverview(from, to, sellerId, categoryId));
    }

    @GetMapping("/admin/top-products")
    public ResponseEntity<java.util.List<java.util.Map<String, Object>>> adminTopProducts(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "10") int limit,
            @RequestParam(required = false) Long sellerId
    ) {
        requireRole("ADMIN");
        return ResponseEntity.ok(analyticsService.getTopProducts(from, to, limit, sellerId));
    }

    @GetMapping("/admin/by-category")
    public ResponseEntity<java.util.List<java.util.Map<String, Object>>> adminByCategory(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) Long sellerId
    ) {
        requireRole("ADMIN");
        return ResponseEntity.ok(analyticsService.getCategoryBreakdown(from, to, sellerId));
    }

    private Long getAuthenticatedUserId() {
        ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attrs == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing request context");
        HttpServletRequest req = attrs.getRequest();
        String auth = req.getHeader("Authorization");
        if (auth == null || !auth.startsWith("Bearer ")) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing token");
        String token = auth.substring(7);
        Long userId = jwtUtil.getUserId(token);
        if (userId == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid token: no user id");
        return userId;
    }

    private void requireRole(String role) {
        ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attrs == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing request context");
        HttpServletRequest req = attrs.getRequest();
        String auth = req.getHeader("Authorization");
        if (auth == null || !auth.startsWith("Bearer ")) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing token");
        String token = auth.substring(7);
        io.jsonwebtoken.Claims claims = jwtUtil.getAllClaimsFromToken(token);

        // Support either a single 'role' claim or a 'roles' collection claim, and also allow gateway-propagated header
        String singleRole = String.valueOf(claims.get("role"));
        Object roles = claims.get("roles");
        String headerRole = req.getHeader("role");

        if (log.isDebugEnabled()) {
            log.debug("Analytics requireRole check: headerRole={}, claimRole={}, rolesClaim={}", headerRole, singleRole, roles);
        }

        boolean allowed = false;
        if (headerRole != null && headerRole.trim().equalsIgnoreCase(role)) allowed = true;
        if (!allowed && singleRole != null && !"null".equalsIgnoreCase(singleRole) && singleRole.trim().equalsIgnoreCase(role)) allowed = true;
        if (!allowed && roles != null && roles.toString().toUpperCase().contains(role.toUpperCase())) allowed = true;

        if (!allowed) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Forbidden: requires role " + role);
        }
    }
}


