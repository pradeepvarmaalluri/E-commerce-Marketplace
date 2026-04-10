package com.ecommerce.userservice.service;

import com.ecommerce.userservice.dto.*;
import com.ecommerce.userservice.entity.User;
import com.ecommerce.userservice.exception.InvalidCredentialsException;
import com.ecommerce.userservice.exception.UserAlreadyExistsException;
import com.ecommerce.userservice.exception.ResourceNotFoundException;
import com.ecommerce.userservice.repository.UserRepository;
import com.ecommerce.userservice.specification.UserSpecification;
import com.ecommerce.userservice.util.JwtTokenUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.StringWriter;
import java.io.PrintWriter;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
@Service
@Slf4j
@Transactional
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenUtil jwtTokenUtil;

    @Autowired
    private OtpService otpService;

    @Autowired
    private EmailService emailService;

    public User registerUser(UserRegistrationRequest registrationRequest) {
        log.info("Attempting to register user with email: {}", registrationRequest.getEmail());
        if (userRepository.findByEmail(registrationRequest.getEmail()).isPresent()) {
            log.warn("User registration failed. Email already exists: {}", registrationRequest.getEmail());
            throw new UserAlreadyExistsException("User with email " + registrationRequest.getEmail() + " already exists.");
        }

        User user = new User();
        user.setName(registrationRequest.getName());
        user.setEmail(registrationRequest.getEmail());
        user.setPassword(passwordEncoder.encode(registrationRequest.getPassword()));
        user.setRole(User.Role.BUYER); // Default role
        user.setStatus(User.UserStatus.PENDING_VERIFICATION);
        user.setEmailVerified(false);

        User savedUser = userRepository.save(user);
        
        // Generate and send OTP (non-fatal if email fails)
        String otp = otpService.generateOtp(registrationRequest.getEmail());
        try {
            emailService.sendOtpEmail(registrationRequest.getEmail(), otp);
        } catch (Exception ex) {
            log.warn("Non-fatal: failed to send OTP email to {}: {}", registrationRequest.getEmail(), ex.getMessage());
        }
        
        log.info("User registered successfully with email: {}, OTP sent", savedUser.getEmail());
        return savedUser;
    }

    public User registerSeller(UserRegistrationRequest registrationRequest) {
        User user = registerUser(registrationRequest);
        user.setRole(User.Role.SELLER);
        user.setUpdatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }
    
    public User registerSeller(SellerRegistrationRequest registrationRequest) {
        log.info("Attempting to register seller with email: {}", registrationRequest.getEmail());
        if (userRepository.findByEmail(registrationRequest.getEmail()).isPresent()) {
            log.warn("Seller registration failed. Email already exists: {}", registrationRequest.getEmail());
            throw new UserAlreadyExistsException("User with email " + registrationRequest.getEmail() + " already exists.");
        }

        User user = new User();
        user.setName(registrationRequest.getName());
        user.setEmail(registrationRequest.getEmail());
        user.setPassword(passwordEncoder.encode(registrationRequest.getPassword()));
        user.setBusinessName(registrationRequest.getBusinessName());
        user.setRole(User.Role.SELLER);
        user.setStatus(User.UserStatus.PENDING_VERIFICATION);
        user.setEmailVerified(false);

        User savedUser = userRepository.save(user);
        
        // Generate and send OTP (non-fatal if email fails)
        String otp = otpService.generateOtp(registrationRequest.getEmail());
        try {
            emailService.sendOtpEmail(registrationRequest.getEmail(), otp);
        } catch (Exception ex) {
            log.warn("Non-fatal: failed to send OTP email to {}: {}", registrationRequest.getEmail(), ex.getMessage());
        }
        
        log.info("Seller registered successfully with ID: {}", savedUser.getId());
        return savedUser;
    }

    public User registerAdmin(UserRegistrationRequest registrationRequest) {
        if (userRepository.findByEmail(registrationRequest.getEmail()).isPresent()) {
            throw new UserAlreadyExistsException("User with email " + registrationRequest.getEmail() + " already exists.");
        }
        User user = new User();
        user.setName(registrationRequest.getName());
        user.setEmail(registrationRequest.getEmail());
        user.setPassword(passwordEncoder.encode(registrationRequest.getPassword()));
        user.setRole(User.Role.ADMIN);
        user.setStatus(User.UserStatus.ACTIVE);
        user.setEmailVerified(true);
        user.setUpdatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }

    public String loginUser(String email, String password) {
        log.info("Attempting to login user with email: {}", email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> {
                    log.warn("Login failed. Invalid email: {}", email);
                    return new InvalidCredentialsException("Invalid credentials.");
                });

        if (!passwordEncoder.matches(password, user.getPassword())) {
            log.warn("Login failed. Invalid password for email: {}", email);
            throw new InvalidCredentialsException("Invalid credentials.");
        }

        // Check if email is verified
        if (!user.isEmailVerified()) {
            log.warn("Login failed. Email not verified for: {}", email);
            throw new InvalidCredentialsException("Please verify your email before logging in.");
        }

        // Check if user is active
        if (user.getStatus() != User.UserStatus.ACTIVE) {
            log.warn("Login failed. User not active: {}", email);
            throw new InvalidCredentialsException("Your account is not active. Please contact support.");
        }

        String token = jwtTokenUtil.generateToken(user);
        log.info("User logged in successfully with email: {}", email);
        return token;
    }

    public Optional<User> findByEmail(String email) {
        log.info("Finding user by email: {}", email);
        return userRepository.findByEmail(email);
    }

    public Page<User> getUsers(String searchTerm, Pageable pageable) {
        log.info("Fetching users with search term: '{}' and pageable: {}", searchTerm, pageable);
        return userRepository.findAll(UserSpecification.hasSearchTerm(searchTerm), pageable);
    }
    
    public Page<UserProfileResponse> getUsersAsProfileResponse(String searchTerm, Pageable pageable) {
        log.info("Fetching users as profile response with search term: '{}' and pageable: {}", searchTerm, pageable);
        Page<User> users = userRepository.findAll(UserSpecification.hasSearchTerm(searchTerm), pageable);
        return users.map(this::toUserProfileResponse);
    }

    public String exportUsersToCsv() {
        log.info("Exporting all users to CSV");
        List<User> users = userRepository.findAll();
        return convertUsersToCsv(users);
    }

    public String getRoleFromToken(String token) {
        return String.valueOf(jwtTokenUtil.getClaimFromToken(token, claims -> claims.get("role")));
    }

    public Long getUserIdFromToken(String token) {
        Object idClaim = jwtTokenUtil.getClaimFromToken(token, claims -> claims.get("id"));
        if (idClaim == null) {
            throw new InvalidCredentialsException("Invalid token: missing id claim");
        }
        if (idClaim instanceof Integer) {
            return ((Integer) idClaim).longValue();
        }
        if (idClaim instanceof Long) {
            return (Long) idClaim;
        }
        return Long.parseLong(String.valueOf(idClaim));
    }

    private String convertUsersToCsv(List<User> users) {
        StringWriter stringWriter = new StringWriter();
        PrintWriter printWriter = new PrintWriter(stringWriter);

        // Write header
        printWriter.println("ID,Name,Email,Role");

        // Write data
        for (User user : users) {
            printWriter.printf("%d,%s,%s,%s%n",
                    user.getId(),
                    user.getName(),
                    user.getEmail(),
                    user.getRole());
        }
        return stringWriter.toString();
    }

    public User verifyOtp(OtpVerificationRequest request) {
        log.info("Verifying OTP for email: {}", request.getEmail());
        
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + request.getEmail()));

        if (user.isEmailVerified()) {
            log.warn("Email already verified for: {}", request.getEmail());
            throw new RuntimeException("Email already verified");
        }

        boolean isValidOtp = otpService.verifyOtp(request.getEmail(), request.getOtp());
        if (!isValidOtp) {
            log.warn("Invalid OTP for email: {}", request.getEmail());
            throw new RuntimeException("Invalid OTP");
        }

        // Update user status
        user.setEmailVerified(true);
        user.setStatus(User.UserStatus.ACTIVE);
        user.setUpdatedAt(LocalDateTime.now());
        
        User savedUser = userRepository.save(user);
        
        // Send success email
        emailService.sendRegistrationSuccessEmail(user.getEmail(), user.getName());
        
        log.info("Email verified successfully for: {}", request.getEmail());
        return savedUser;
    }

    public void resendOtp(ResendOtpRequest request) {
        log.info("Resending OTP for email: {}", request.getEmail());
        
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + request.getEmail()));

        if (user.isEmailVerified()) {
            log.warn("Email already verified for: {}", request.getEmail());
            throw new RuntimeException("Email already verified");
        }

        // Generate and send new OTP
        String otp = otpService.generateOtp(request.getEmail());
        emailService.sendOtpEmail(request.getEmail(), otp);
        
        log.info("OTP resent successfully to: {}", request.getEmail());
    }

    public User updateUserRole(Long userId, User.Role role) {
        log.info("Updating user role for ID: {} to role: {}", userId, role);
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        user.setRole(role);
        user.setUpdatedAt(LocalDateTime.now());
        
        User savedUser = userRepository.save(user);
        log.info("User role updated successfully for ID: {}", userId);
        return savedUser;
    }

    public User approveSeller(SellerApprovalRequest request) {
        log.info("Processing seller approval for user ID: {}, approved: {}", request.getUserId(), request.getApproved());
        
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + request.getUserId()));

        if (user.getRole() != User.Role.SELLER) {
            log.warn("User is not a seller: {}", request.getUserId());
            throw new RuntimeException("User is not a seller");
        }

        if (request.getApproved()) {
            user.setSellerApproved(true);
            user.setSellerRejected(false);
        } else {
            user.setSellerApproved(false);
            user.setSellerRejected(true);
        }
        user.setUpdatedAt(LocalDateTime.now());
        
        User savedUser = userRepository.save(user);
        
        // Send approval/rejection email
        emailService.sendSellerApprovalEmail(user.getEmail(), user.getName(), request.getApproved(), request.getRejectionReason());
        
        log.info("Seller approval processed for user ID: {}", request.getUserId());
        return savedUser;
    }

    public List<User> getPendingSellers() {
        log.info("Fetching pending sellers");
        // Only return sellers that are pending (not approved and not rejected)
        return userRepository.findByRoleAndSellerApprovedAndSellerRejected(User.Role.SELLER, false, false);
    }
    
    public List<User> getRejectedSellers() {
        log.info("Fetching rejected sellers");
        return userRepository.findByRoleAndSellerRejected(User.Role.SELLER, true);
    }

    public User getUserById(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    // PROFILE MANAGEMENT

    public UserProfileResponse getMyProfile(Long userId) {
        User user = getUserById(userId);
        return toUserProfileResponse(user);
    }

    public UserProfileResponse updateMyProfile(Long userId, UpdateUserProfileRequest request) {
        User user = getUserById(userId);
        user.setName(request.getName());
        user.setPhone(request.getPhone());
        user.setDateOfBirth(request.getDateOfBirth());
        if (request.getGender() != null) {
            user.setGender(request.getGender());
        }
        user.setAvatarUrl(request.getAvatarUrl());
        user.setAbout(request.getAbout());
        user.setAddressLine1(request.getAddressLine1());
        user.setAddressLine2(request.getAddressLine2());
        user.setCity(request.getCity());
        user.setState(request.getState());
        user.setCountry(request.getCountry());
        user.setPostalCode(request.getPostalCode());
        user.setPreferencesJson(request.getPreferencesJson());
        user.setUpdatedAt(LocalDateTime.now());
        User saved = userRepository.save(user);
        return toUserProfileResponse(saved);
    }

    public void changeMyPassword(Long userId, ChangePasswordRequest request) {
        User user = getUserById(userId);
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Current password is incorrect");
        }
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
    }

    public void requestEmailChange(Long userId, RequestEmailChangeRequest request) {
        String newEmail = request.getNewEmail();
        if (userRepository.findByEmail(newEmail).isPresent()) {
            throw new UserAlreadyExistsException("Email is already in use");
        }
        String otp = otpService.generateOtp(newEmail);
        emailService.sendOtpEmail(newEmail, otp);
    }

    public void confirmEmailChange(Long userId, ConfirmEmailChangeRequest request) {
        String newEmail = request.getNewEmail();
        if (!otpService.verifyOtp(newEmail, request.getOtp())) {
            throw new RuntimeException("Invalid OTP");
        }
        if (userRepository.findByEmail(newEmail).isPresent()) {
            throw new UserAlreadyExistsException("Email is already in use");
        }
        User user = getUserById(userId);
        user.setEmail(newEmail);
        user.setEmailVerified(true);
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
    }

    private UserProfileResponse toUserProfileResponse(User user) {
        UserProfileResponse dto = new UserProfileResponse();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setDateOfBirth(user.getDateOfBirth());
        dto.setGender(user.getGender());
        dto.setAvatarUrl(user.getAvatarUrl());
        dto.setAbout(user.getAbout());
        dto.setAddressLine1(user.getAddressLine1());
        dto.setAddressLine2(user.getAddressLine2());
        dto.setCity(user.getCity());
        dto.setState(user.getState());
        dto.setCountry(user.getCountry());
        dto.setPostalCode(user.getPostalCode());
        dto.setPreferencesJson(user.getPreferencesJson());
        dto.setBusinessName(user.getBusinessName());
        
        // Admin fields
        dto.setRole(user.getRole());
        dto.setStatus(user.getStatus());
        dto.setEmailVerified(user.isEmailVerified());
        dto.setSellerApproved(user.isSellerApproved());
        dto.setSellerRejected(user.isSellerRejected());
        dto.setCreatedAt(user.getCreatedAt());
        dto.setUpdatedAt(user.getUpdatedAt());
        
        return dto;
    }
    
    public byte[] exportUsersToPdf() {
        log.info("Exporting users to PDF (Real-Time Report)");

        List<User> users = userRepository.findAll();

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 36, 36, 54, 36); // margins
            PdfWriter.getInstance(document, baos);
            document.open();

            // --- Header / Title ---
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20, new Color(33, 37, 41));
            Paragraph header = new Paragraph("E-Commerce User Directory", headerFont);
            header.setAlignment(Element.ALIGN_CENTER);
            document.add(header);

            Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 11, Color.GRAY);
            Paragraph sub = new Paragraph("Generated on: " +
                    java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")), subFont);
            sub.setAlignment(Element.ALIGN_CENTER);
            document.add(sub);

            document.add(new Paragraph("\n"));

            // --- Table ---
            PdfPTable table = new PdfPTable(5);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{1.2f, 3f, 4f, 2f, 2f});

            // --- Header Row ---
            Font tableHeaderFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, Color.WHITE);
            PdfPCell headerCell = new PdfPCell();
            headerCell.setBackgroundColor(new Color(52, 58, 64)); // dark gray
            headerCell.setPadding(6);
            headerCell.setHorizontalAlignment(Element.ALIGN_CENTER);

            String[] headers = {"ID", "Name", "Email", "Role", "Status"};
            for (String col : headers) {
                headerCell.setPhrase(new Phrase(col, tableHeaderFont));
                table.addCell(headerCell);
            }

            // --- Data Rows ---
            Font cellFont = FontFactory.getFont(FontFactory.HELVETICA, 11, Color.BLACK);
            boolean alternate = false;

            for (User user : users) {
                Color bg = alternate ? new Color(245, 245, 245) : Color.WHITE;
                alternate = !alternate;

                addTableCell(table, String.valueOf(user.getId()), cellFont, bg);
                addTableCell(table, user.getName(), cellFont, bg);
                addTableCell(table, user.getEmail(), cellFont, bg);
                addTableCell(table, user.getRole() != null ? user.getRole().name() : "-", cellFont, bg);
                addTableCell(table, user.getStatus() != null ? user.getStatus().name() : "-", cellFont, bg);
            }

            document.add(table);

            // --- Footer / Summary ---
            document.add(new Paragraph("\n"));
            Font footerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, new Color(33, 37, 41));
            Paragraph summary = new Paragraph("Total Users: " + users.size(), footerFont);
            summary.setAlignment(Element.ALIGN_RIGHT);
            document.add(summary);

            document.close();

            log.info("✅ Real-time User PDF export generated successfully");
            return baos.toByteArray();

        } catch (Exception e) {
            log.error("❌ Error generating real-time PDF export", e);
            throw new RuntimeException("Failed to generate real-time PDF: " + e.getMessage(), e);
        }
    }

    /**
     * Utility method to create a styled table cell
     */
    private void addTableCell(PdfPTable table, String text, Font font, Color backgroundColor) {
        PdfPCell cell = new PdfPCell(new Phrase(text != null ? text : "-", font));
        cell.setBackgroundColor(backgroundColor);
        cell.setPadding(5);
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        table.addCell(cell);
    }

}
