package com.ecommerce.userservice.service;

import com.ecommerce.userservice.util.HtmlEmailTemplate;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
@Slf4j
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private HtmlEmailTemplate htmlEmailTemplate;

    @Value("${spring.mail.enabled:false}")
    private boolean mailEnabled;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    public void sendOtpEmail(String email, String otp) {
        if (!mailEnabled) {
            log.warn("Email sending disabled (spring.mail.enabled=false). OTP for {} is: {}", email, otp);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            if (fromAddress != null && !fromAddress.isBlank()) {
                helper.setFrom(fromAddress);
            }
            helper.setTo(email);
            helper.setSubject("E-Commerce - Email Verification OTP");
            
            String htmlContent = htmlEmailTemplate.getOtpEmailTemplate("User", otp);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            log.info("OTP email sent successfully to: {}", email);
        } catch (MessagingException e) {
            log.warn("Failed to send OTP email to: {}. Proceeding without email in development.", email);
        }
    }

    public void sendRegistrationSuccessEmail(String email, String name) {
        if (!mailEnabled) {
            log.warn("Email sending disabled (spring.mail.enabled=false). Skipping registration success email for {}.", email);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            if (fromAddress != null && !fromAddress.isBlank()) {
                helper.setFrom(fromAddress);
            }
            helper.setTo(email);
            helper.setSubject("E-Commerce - Registration Successful");
            
            String htmlContent = htmlEmailTemplate.getRegistrationSuccessEmailTemplate(name);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            log.info("Registration success email sent to: {}", email);
        } catch (MessagingException e) {
            log.warn("Failed to send registration success email to: {}. Proceeding without email in development.", email);
        }
    }

    public void sendSellerApprovalEmail(String email, String name, boolean approved) {
        sendSellerApprovalEmail(email, name, approved, null);
    }
    
    public void sendSellerApprovalEmail(String email, String name, boolean approved, String rejectionReason) {
        if (!mailEnabled) {
            log.warn("Email sending disabled (spring.mail.enabled=false). Skipping seller approval email for {} (approved={}).", email, approved);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            if (fromAddress != null && !fromAddress.isBlank()) {
                helper.setFrom(fromAddress);
            }
            helper.setTo(email);
            
            String htmlContent;
            if (approved) {
                helper.setSubject("E-Commerce - Seller Account Approved");
                htmlContent = htmlEmailTemplate.getSellerApprovalEmailTemplate(name, true, null);
            } else {
                helper.setSubject("E-Commerce - Seller Account Rejected");
                htmlContent = htmlEmailTemplate.getSellerApprovalEmailTemplate(name, false, rejectionReason);
            }
            
            helper.setText(htmlContent, true);
            mailSender.send(message);
            log.info("Seller approval email sent to: {} (approved={}, hasCustomReason={})", email, approved, rejectionReason != null && !rejectionReason.trim().isEmpty());
        } catch (MessagingException e) {
            log.warn("Failed to send seller approval email to: {}. Proceeding without email in development.", email);
        }
    }
}
