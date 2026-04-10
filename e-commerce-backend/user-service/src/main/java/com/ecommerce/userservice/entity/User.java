package com.ecommerce.userservice.entity;

import lombok.Data;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.time.LocalDate;

@Entity
@Data
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
    private String email;
    private String password;
    
    // Profile fields
    private String phone;
    private LocalDate dateOfBirth;
    
    @Enumerated(EnumType.STRING)
    private Gender gender = Gender.PREFER_NOT_TO_SAY;
    
    private String avatarUrl;
    
    @Column(length = 1000)
    private String about;
    
    // Address fields
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String country;
    private String postalCode;
    
    @Lob
    private String preferencesJson; // JSON blob for user preferences/settings
    
    @Enumerated(EnumType.STRING)
    private Role role = Role.BUYER; // Default role
    
    @Enumerated(EnumType.STRING)
    private UserStatus status = UserStatus.PENDING_VERIFICATION; // Email verification status
    
    private boolean emailVerified = false;
    private boolean sellerApproved = false; // For seller role approval
    private boolean sellerRejected = false; // For seller role rejection
    
    // Seller-specific fields
    private String businessName; // Business/Shop name for sellers
    
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();
    
    public enum Role {
        BUYER, SELLER, ADMIN
    }
    
    public enum UserStatus {
        PENDING_VERIFICATION, ACTIVE, INACTIVE, SUSPENDED
    }
    
    public enum Gender {
        MALE, FEMALE, OTHER, PREFER_NOT_TO_SAY
    }
}
