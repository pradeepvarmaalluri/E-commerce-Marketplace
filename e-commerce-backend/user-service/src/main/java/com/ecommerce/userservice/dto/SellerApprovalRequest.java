package com.ecommerce.userservice.dto;

import lombok.Data;

import jakarta.validation.constraints.NotNull;

@Data
public class SellerApprovalRequest {

    @NotNull(message = "User ID cannot be null")
    private Long userId;

    @NotNull(message = "Approval status cannot be null")
    private Boolean approved;
    
    private String rejectionReason;
}
