package com.ecommerce.userservice.dto;

import lombok.Data;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

@Data
public class RequestEmailChangeRequest {
    @NotBlank
    @Email
    private String newEmail;
}


