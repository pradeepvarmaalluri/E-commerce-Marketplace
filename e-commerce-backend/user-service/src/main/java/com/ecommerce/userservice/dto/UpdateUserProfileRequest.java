package com.ecommerce.userservice.dto;

import com.ecommerce.userservice.entity.User;
import lombok.Data;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

@Data
public class UpdateUserProfileRequest {
    @NotBlank(message = "Name cannot be blank")
    private String name;

    @Pattern(regexp = "^$|^[+0-9\\-() ]{7,20}$", message = "Invalid phone number")

    private String phone;

    @Past(message = "Date of birth must be in the past")
    private LocalDate dateOfBirth;

    private User.Gender gender;

    @Size(max = 1000, message = "About must be at most 1000 characters")
    private String about;

    private String avatarUrl;

    @Size(max = 255)
    private String addressLine1;
    @Size(max = 255)
    private String addressLine2;
    @Size(max = 100)
    private String city;
    @Size(max = 100)
    private String state;
    @Size(max = 100)
    private String country;
    @Size(max = 20)
    private String postalCode;

    private String preferencesJson;
}


