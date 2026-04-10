package com.ecommerce.orderservice.service;

import com.ecommerce.orderservice.util.HtmlEmailTemplate;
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

    public void sendReturnStartedEmail(String to, Long orderId, Long orderItemId) {
        if (to == null || to.isBlank()) {
            log.warn("Cannot send Return Started email: recipient empty for order {}", orderId);
            return;
        }
        if (!mailEnabled) {
            log.warn("Email disabled. Skipping return started email to {} for order {}.", to, orderId);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            if (fromAddress != null && !fromAddress.isBlank()) {
                helper.setFrom(fromAddress);
            }
            helper.setTo(to);
            helper.setSubject("Return Requested - Order #" + orderId);
            String html = "<h2>Return Requested</h2><p>We received your return request for item #" + orderItemId + 
                    ". We'll keep you updated.</p>";
            helper.setText(htmlEmailTemplateSection(html), true);
            mailSender.send(message);
        } catch (MessagingException e) {
            log.warn("Failed to send return started email to {} for order {}: {}", to, orderId, e.getMessage());
        }
    }

    public void sendReturnApprovedEmail(String to, Long orderId) {
        if (to == null || to.isBlank()) {
            log.warn("Cannot send Return Approved email: recipient empty for order {}", orderId);
            return;
        }
        if (!mailEnabled) {
            log.warn("Email disabled. Skipping return approved email to {} for order {}.", to, orderId);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            if (fromAddress != null && !fromAddress.isBlank()) {
                helper.setFrom(fromAddress);
            }
            helper.setTo(to);
            helper.setSubject("Return Approved - Order #" + orderId);
            String html = "<h2 class=\"status-approved\">Return Approved</h2><p>Your return request has been approved. Please ship the item back.</p>";
            helper.setText(htmlEmailTemplateSection(html), true);
            mailSender.send(message);
        } catch (MessagingException e) {
            log.warn("Failed to send return approved email to {} for order {}: {}", to, orderId, e.getMessage());
        }
    }

    public void sendReturnRejectedEmail(String to, Long orderId, String reason) {
        if (to == null || to.isBlank()) {
            log.warn("Cannot send Return Rejected email: recipient empty for order {}", orderId);
            return;
        }
        if (!mailEnabled) {
            log.warn("Email disabled. Skipping return rejected email to {} for order {}.", to, orderId);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            if (fromAddress != null && !fromAddress.isBlank()) {
                helper.setFrom(fromAddress);
            }
            helper.setTo(to);
            helper.setSubject("Return Rejected - Order #" + orderId);
            String html = "<h2 class=\"status-rejected\">Return Rejected</h2><p>Your return request was rejected. Reason: " + (reason != null ? reason : "Not specified") + "</p>";
            helper.setText(htmlEmailTemplateSection(html), true);
            mailSender.send(message);
        } catch (MessagingException e) {
            log.warn("Failed to send return rejected email to {} for order {}: {}", to, orderId, e.getMessage());
        }
    }

    public void sendReturnProcessedEmail(String to, Long orderId) {
        if (to == null || to.isBlank()) {
            log.warn("Cannot send Return Processed email: recipient empty for order {}", orderId);
            return;
        }
        if (!mailEnabled) {
            log.warn("Email disabled. Skipping return processed email to {} for order {}.", to, orderId);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            if (fromAddress != null && !fromAddress.isBlank()) {
                helper.setFrom(fromAddress);
            }
            helper.setTo(to);
            helper.setSubject("Return Processed - Order #" + orderId);
            String html = "<h2>Return Processed</h2><p>We have processed your return. Refund will reflect shortly.</p>";
            helper.setText(htmlEmailTemplateSection(html), true);
            mailSender.send(message);
        } catch (MessagingException e) {
            log.warn("Failed to send return processed email to {} for order {}: {}", to, orderId, e.getMessage());
        }
    }

    private String htmlEmailTemplateSection(String innerHtml) {
        // Reuse the header/footer from the template used for status emails
        String header = com.ecommerce.orderservice.util.HtmlEmailTemplate.class
                .getDeclaredFields()[0] != null ? "" : ""; // placeholder to avoid refactoring constants to public
        // Since HEADER/FOOTER are private, reuse order status template structure by simple wrapper
        return "<!DOCTYPE html><html><body><div style=\"font-family:Segoe UI,Arial\">" + innerHtml + "</div></body></html>";
    }

    public void sendOrderStatusEmail(String to, String customerName, Long orderId, String status, String trackingNumber) {
        if (!mailEnabled) {
            log.warn("Email disabled. Skipping order status email to {} for order {}.", to, orderId);
            return;
        }
        try {
            if (!mailEnabled) {
                log.warn("Email disabled. Skipping order status email to {} for order {}.", to, orderId);
                return;
            }
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            if (fromAddress != null && !fromAddress.isBlank()) {
                helper.setFrom(fromAddress);
            }
            helper.setTo(to);
            helper.setSubject("Order #" + orderId + " Status Update - " + status);
            String htmlContent = htmlEmailTemplate.getOrderStatusEmailTemplate(customerName, orderId, status, trackingNumber);
            helper.setText(htmlContent, true);
            mailSender.send(message);
            log.info("Order status email sent to {} for order {}", to, orderId);
        } catch (MessagingException e) {
            log.warn("Failed to send order status email to {} for order {}: {}", to, orderId, e.getMessage());
        }
    }
}


