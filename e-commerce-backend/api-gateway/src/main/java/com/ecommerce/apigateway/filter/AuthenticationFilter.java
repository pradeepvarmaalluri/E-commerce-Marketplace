package com.ecommerce.apigateway.filter;

import com.ecommerce.apigateway.util.JwtUtil;
import com.ecommerce.apigateway.validator.RouterValidator;
import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.context.config.annotation.RefreshScope;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@RefreshScope
@Component
public class AuthenticationFilter implements GatewayFilter {

    @Autowired
    private RouterValidator routerValidator;

    @Autowired
    private JwtUtil jwtUtil;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();

        if (routerValidator.isSecured.test(request)) {
            if (this.isAuthMissing(request)) {
                return this.onJsonError(exchange, HttpStatus.UNAUTHORIZED, "AUTH_MISSING", "Authorization header is missing or invalid");
            }

            final String token = this.getAuthHeader(request);

            if (jwtUtil.isInvalid(token)) {
                return this.onJsonError(exchange, HttpStatus.UNAUTHORIZED, "AUTH_INVALID", "Token is expired or invalid");
            }

            // Extract user role and validate access
            Claims claims = jwtUtil.getAllClaimsFromToken(token);
            String userRole = String.valueOf(claims.get("role"));
            
            if (!routerValidator.hasRequiredRole(request, userRole)) {
                return this.onJsonError(exchange, HttpStatus.FORBIDDEN, "FORBIDDEN", "Insufficient permissions for this resource");
            }

            this.populateRequestWithHeaders(exchange, token);
        }
        return chain.filter(exchange);
    }

    private Mono<Void> onJsonError(ServerWebExchange exchange, HttpStatus status, String code, String message) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(status);
        response.getHeaders().add("Content-Type", "application/json");
        String body = String.format("{\"code\":\"%s\",\"message\":\"%s\"}", code, message);
        return response.writeWith(Mono.just(response.bufferFactory().wrap(body.getBytes())));
    }

    private String getAuthHeader(ServerHttpRequest request) {
        String header = request.getHeaders().getFirst("Authorization");
        if (header == null || !header.startsWith("Bearer ")) {
            return "";
        }
        return header.substring(7);
    }

    private boolean isAuthMissing(ServerHttpRequest request) {
        String header = request.getHeaders().getFirst("Authorization");
        return header == null || !header.startsWith("Bearer ");
    }

    private void populateRequestWithHeaders(ServerWebExchange exchange, String token) {
        Claims claims = jwtUtil.getAllClaimsFromToken(token);
        exchange.getRequest().mutate()
                .header("id", String.valueOf(claims.get("id")))
                .header("role", String.valueOf(claims.get("role")))
                .build();
    }
}
