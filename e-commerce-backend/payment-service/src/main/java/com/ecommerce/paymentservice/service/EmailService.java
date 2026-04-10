package com.ecommerce.paymentservice.service;

import com.ecommerce.paymentservice.util.HtmlEmailTemplate;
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

    public void sendSimpleEmail(String to, String subject, String body) {
        if (!mailEnabled) {
            log.warn("Email disabled. Skipping email to {} with subject {}.", to, subject);
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            if (fromAddress != null && !fromAddress.isBlank()) {
                message.setFrom(fromAddress);
            }
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
            log.info("Email sent to {} with subject {}", to, subject);
        } catch (Exception e) {
            log.warn("Failed to send email to {}: {}", to, e.getMessage());
        }
    }

    public void sendPaymentConfirmationEmail(String to, String customerName, String amount, String paymentMethod, String transactionId) {
        if (!mailEnabled) {
            log.warn("Email disabled. Skipping payment confirmation email to {}.", to);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            if (fromAddress != null && !fromAddress.isBlank()) {
                helper.setFrom(fromAddress);
            }
            helper.setTo(to);
            helper.setSubject("Payment Confirmation - $" + amount);
            
            String htmlContent = htmlEmailTemplate.getPaymentConfirmationEmailTemplate(customerName, amount, paymentMethod, transactionId);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            log.info("Payment confirmation email sent to {}", to);
        } catch (MessagingException e) {
            log.warn("Failed to send payment confirmation email to {}: {}", to, e.getMessage());
        }
    }

    public void sendPaymentFailedEmail(String to, String customerName, String amount, String reason) {
        if (!mailEnabled) {
            log.warn("Email disabled. Skipping payment failed email to {}.", to);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            if (fromAddress != null && !fromAddress.isBlank()) {
                helper.setFrom(fromAddress);
            }
            helper.setTo(to);
            helper.setSubject("Payment Failed - $" + amount);
            
            String htmlContent = htmlEmailTemplate.getPaymentFailedEmailTemplate(customerName, amount, reason);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            log.info("Payment failed email sent to {}", to);
        } catch (MessagingException e) {
            log.warn("Failed to send payment failed email to {}: {}", to, e.getMessage());
        }
    }
}


