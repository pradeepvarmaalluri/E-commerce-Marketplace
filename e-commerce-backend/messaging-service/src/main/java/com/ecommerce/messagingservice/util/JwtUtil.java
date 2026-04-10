package com.ecommerce.messagingservice.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.security.Key;

@Component
public class JwtUtil {

    @Value("${jwt.secret}")
    private String jwtSecret;

    private Key key;

    @PostConstruct
    public void init() {
        this.key = Keys.hmacShaKeyFor(jwtSecret.getBytes());
    }

    public Long getUserIdFromToken(String authHeaderOrToken) {
        String token = authHeaderOrToken;
        if (token != null && token.startsWith("Bearer ")) {
            token = token.substring(7);
        }
        Claims claims = Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token).getBody();
        Object id = claims.get("id");
        if (id == null) {
            // fallback: some tokens might use subject as id
            String sub = claims.getSubject();
            try { return Long.parseLong(sub); } catch (Exception ignore) { return null; }
        }
        if (id instanceof Number n) return n.longValue();
        return Long.parseLong(String.valueOf(id));
    }
}
