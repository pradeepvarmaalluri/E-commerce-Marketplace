package com.ecommerce.userservice.controller;

import com.ecommerce.userservice.dto.*;
import com.ecommerce.userservice.entity.User;
import com.ecommerce.userservice.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpHeaders;

import jakarta.validation.Valid;
import java.util.Collections;
import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    private boolean isAdmin(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            throw new RuntimeException("Missing or invalid Authorization header");
        }
        String role = userService.getRoleFromToken(authorization.substring(7));
        return User.Role.ADMIN.name().equalsIgnoreCase(role);
    }

    private Long getUserId(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            throw new RuntimeException("Missing or invalid Authorization header");
        }
        return userService.getUserIdFromToken(authorization.substring(7));
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<User>> registerUser(@Valid @RequestBody UserRegistrationRequest registrationRequest) {
        User user = userService.registerUser(registrationRequest);
        ApiResponse<User> response = new ApiResponse<>(true, "User registered successfully.", user);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register/seller")
    public ResponseEntity<ApiResponse<User>> registerSeller(@Valid @RequestBody SellerRegistrationRequest registrationRequest) {
        User user = userService.registerSeller(registrationRequest);
        ApiResponse<User> response = new ApiResponse<>(true, "Seller registered successfully.", user);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/admin/register")
    public ResponseEntity<ApiResponse<User>> registerAdmin(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @Valid @RequestBody UserRegistrationRequest registrationRequest) {
    	
    	
        if (!isAdmin(authorization)) {
            return ResponseEntity.status(403).body(new ApiResponse<>(false, "Forbidden: Admins only", null));
        }
        User user = userService.registerAdmin(registrationRequest);
        ApiResponse<User> response = new ApiResponse<>(true, "Admin registered successfully.", user);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<?>> loginUser(@Valid @RequestBody LoginRequest loginRequest) {
        String token = userService.loginUser(loginRequest.getEmail(), loginRequest.getPassword());
        ApiResponse<?> response = new ApiResponse<>(true, "Login successful.", Collections.singletonMap("token", token));
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<UserProfileResponse>>> getUsers(
            @RequestParam(required = false) String search,
            Pageable pageable) {
        Page<UserProfileResponse> users = userService.getUsersAsProfileResponse(search, pageable);
        ApiResponse<Page<UserProfileResponse>> response = new ApiResponse<>(true, "Users retrieved successfully.", users);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/export/csv")
    public ResponseEntity<String> exportUsersToCsv() {
        String csvData = userService.exportUsersToCsv();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.TEXT_PLAIN);
        headers.setContentDispositionFormData("attachment", "users.csv");
        return ResponseEntity.ok().headers(headers).body(csvData);
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<ApiResponse<User>> verifyOtp(@Valid @RequestBody OtpVerificationRequest request) {
        User user = userService.verifyOtp(request);
        ApiResponse<User> response = new ApiResponse<>(true, "Email verified successfully.", user);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/resend-otp")
    public ResponseEntity<ApiResponse<Void>> resendOtp(@Valid @RequestBody ResendOtpRequest request) {
        userService.resendOtp(request);
        ApiResponse<Void> response = new ApiResponse<>(true, "OTP resent successfully.", null);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{userId}/role")
    public ResponseEntity<ApiResponse<User>> updateUserRole(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @PathVariable Long userId, 
            @RequestParam User.Role role) {
        if (!isAdmin(authorization)) {
            return ResponseEntity.status(403).body(new ApiResponse<>(false, "Forbidden: Admins only", null));
        }
        User user = userService.updateUserRole(userId, role);
        ApiResponse<User> response = new ApiResponse<>(true, "User role updated successfully.", user);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/seller/approve")
    public ResponseEntity<ApiResponse<User>> approveSeller(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @Valid @RequestBody SellerApprovalRequest request) {
        if (!isAdmin(authorization)) {
            return ResponseEntity.status(403).body(new ApiResponse<>(false, "Forbidden: Admins only", null));
        }
        User user = userService.approveSeller(request);
        ApiResponse<User> response = new ApiResponse<>(true, "Seller approval processed successfully.", user);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/sellers/pending")
    public ResponseEntity<ApiResponse<List<User>>> getPendingSellers(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        if (!isAdmin(authorization)) {
            return ResponseEntity.status(403).body(new ApiResponse<>(false, "Forbidden: Admins only", null));
        }
        List<User> pendingSellers = userService.getPendingSellers();
        ApiResponse<List<User>> response = new ApiResponse<>(true, "Pending sellers retrieved successfully.", pendingSellers);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/sellers/rejected")
    public ResponseEntity<ApiResponse<List<User>>> getRejectedSellers(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        if (!isAdmin(authorization)) {
            return ResponseEntity.status(403).body(new ApiResponse<>(false, "Forbidden: Admins only", null));
        }
        List<User> rejectedSellers = userService.getRejectedSellers();
        ApiResponse<List<User>> response = new ApiResponse<>(true, "Rejected sellers retrieved successfully.", rejectedSellers);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<User>> getUserById(@PathVariable Long id) {
        User user = userService.getUserById(id);
        ApiResponse<User> response = new ApiResponse<>(true, "User retrieved successfully.", user);
        return ResponseEntity.ok(response);
    }

    // Profile management endpoints

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getMyProfile(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        Long userId = getUserId(authorization);
        UserProfileResponse profile = userService.getMyProfile(userId);
        ApiResponse<UserProfileResponse> response = new ApiResponse<>(true, "Profile retrieved successfully.", profile);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateMyProfile(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @Valid @RequestBody UpdateUserProfileRequest request) {
        Long userId = getUserId(authorization);
        UserProfileResponse profile = userService.updateMyProfile(userId, request);
        ApiResponse<UserProfileResponse> response = new ApiResponse<>(true, "Profile updated successfully.", profile);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/me/change-password")
    public ResponseEntity<ApiResponse<Void>> changeMyPassword(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @Valid @RequestBody ChangePasswordRequest request) {
        Long userId = getUserId(authorization);
        userService.changeMyPassword(userId, request);
        ApiResponse<Void> response = new ApiResponse<>(true, "Password changed successfully.", null);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/me/email-change/request")
    public ResponseEntity<ApiResponse<Void>> requestEmailChange(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @Valid @RequestBody RequestEmailChangeRequest request) {
        Long userId = getUserId(authorization);
        userService.requestEmailChange(userId, request);
        ApiResponse<Void> response = new ApiResponse<>(true, "OTP sent to new email.", null);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/me/email-change/confirm")
    public ResponseEntity<ApiResponse<Void>> confirmEmailChange(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @Valid @RequestBody ConfirmEmailChangeRequest request) {
        Long userId = getUserId(authorization);
        userService.confirmEmailChange(userId, request);
        ApiResponse<Void> response = new ApiResponse<>(true, "Email updated successfully.", null);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/export/pdf")
    public ResponseEntity<byte[]> exportUsersToPdf() {
        byte[] pdf = userService.exportUsersToPdf();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "user-report.pdf");

        return ResponseEntity.ok().headers(headers).body(pdf);
    }


}
