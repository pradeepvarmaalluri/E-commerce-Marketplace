package com.ecommerce.userservice.dto;

import com.ecommerce.userservice.entity.User;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class UserProfileResponse {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private LocalDate dateOfBirth;
    private User.Gender gender;
    private String avatarUrl;
    private String about;
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String country;
    private String postalCode;
    private String preferencesJson;
    private String businessName;
    
    // Admin fields
    private User.Role role;
    private User.UserStatus status;
    private boolean emailVerified;
    private boolean sellerApproved;
    private boolean sellerRejected;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Computed field for frontend compatibility
    public boolean getIsActive() {
        return status == User.UserStatus.ACTIVE;
    }
}


