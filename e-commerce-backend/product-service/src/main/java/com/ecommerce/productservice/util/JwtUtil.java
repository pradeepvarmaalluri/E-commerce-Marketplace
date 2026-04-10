package com.ecommerce.productservice.util;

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
    private String secret;

    private Key key;

    @PostConstruct
    public void init(){
        this.key = Keys.hmacShaKeyFor(secret.getBytes());
    }

    public Claims getAllClaimsFromToken(String token) {
        return Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token).getBody();
    }

    public Long getUserId(String token) {
        Claims claims = getAllClaimsFromToken(token);
        Object id = claims.get("id");
        if (id == null) return null;
        if (id instanceof Number n) return n.longValue();
        return Long.parseLong(String.valueOf(id));
    }

    public String getRole(String token) {
        Claims claims = getAllClaimsFromToken(token);
        Object role = claims.get("role");
        return role != null ? String.valueOf(role) : null;
    }

    public String getUserRole(String token) {
        return getRole(token);
    }
}


