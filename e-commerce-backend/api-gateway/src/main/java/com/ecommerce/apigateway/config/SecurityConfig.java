package com.ecommerce.apigateway.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityWebFilterChain springSecurityFilterChain(ServerHttpSecurity http) {
        http
            .csrf(ServerHttpSecurity.CsrfSpec::disable)
            .authorizeExchange(exchanges -> exchanges
                .pathMatchers(
                    "/api/users/register",
                    "/api/users/login",
                    "/api/users/verify-otp",
                    "/api/users/resend-otp",
                    "/api/reviews/product/*/rating"
                ).permitAll()
                .anyExchange().permitAll()
            );
        return http.build();
    }
}


