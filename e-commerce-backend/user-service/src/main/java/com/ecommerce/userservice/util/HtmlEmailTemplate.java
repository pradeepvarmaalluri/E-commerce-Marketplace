package com.ecommerce.userservice.util;

import org.springframework.stereotype.Component;

@Component
public class HtmlEmailTemplate {

    private static final String HEADER_HTML = """
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>E-Commerce Platform</title>
            <style>
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    line-height: 1.6;
                    color: #333;
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 0;
                    background-color: #f8f9fa;
                }
                .email-container {
                    background-color: #ffffff;
                    border-radius: 8px;
                    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                    overflow: hidden;
                    margin: 20px;
                }
                .header {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 30px 20px;
                    text-align: center;
                }
                .header h1 {
                    margin: 0;
                    font-size: 28px;
                    font-weight: 600;
                }
                .header p {
                    margin: 10px 0 0 0;
                    font-size: 16px;
                    opacity: 0.9;
                }
                .content {
                    padding: 40px 30px;
                }
                .content h2 {
                    color: #2c3e50;
                    font-size: 24px;
                    margin: 0 0 20px 0;
                    font-weight: 600;
                }
                .content p {
                    font-size: 16px;
                    margin: 0 0 20px 0;
                    color: #555;
                }
                .otp-container {
                    background-color: #f8f9fa;
                    border: 2px dashed #667eea;
                    border-radius: 8px;
                    padding: 20px;
                    text-align: center;
                    margin: 20px 0;
                }
                .otp-code {
                    font-size: 32px;
                    font-weight: bold;
                    color: #667eea;
                    letter-spacing: 5px;
                    margin: 10px 0;
                }
                .button {
                    display: inline-block;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 12px 30px;
                    text-decoration: none;
                    border-radius: 25px;
                    font-weight: 600;
                    margin: 20px 0;
                    transition: transform 0.2s;
                }
                .button:hover {
                    transform: translateY(-2px);
                }
                .footer {
                    background-color: #f8f9fa;
                    padding: 30px;
                    text-align: center;
                    border-top: 1px solid #e9ecef;
                }
                .footer p {
                    margin: 0;
                    font-size: 14px;
                    color: #6c757d;
                }
                .footer a {
                    color: #667eea;
                    text-decoration: none;
                }
                .status-approved {
                    color: #28a745;
                    font-weight: bold;
                }
                .status-rejected {
                    color: #dc3545;
                    font-weight: bold;
                }
                .order-details {
                    background-color: #f8f9fa;
                    border-radius: 8px;
                    padding: 20px;
                    margin: 20px 0;
                }
                .order-details h3 {
                    margin: 0 0 15px 0;
                    color: #2c3e50;
                }
                .order-details p {
                    margin: 5px 0;
                    font-size: 14px;
                }
                .tracking-info {
                    background-color: #e3f2fd;
                    border-left: 4px solid #2196f3;
                    padding: 15px;
                    margin: 20px 0;
                }
                .tracking-info strong {
                    color: #1976d2;
                }
            </style>
        </head>
        <body>
            <div class="email-container">
                <div class="header">
                    <h1>🛍️ E-Commerce Platform</h1>
                    <p>Your trusted online shopping destination</p>
                </div>
                <div class="content">
        """;

    private static final String FOOTER_HTML = """
                </div>
                <div class="footer">
                    <p>Thank you for choosing our platform!</p>
                    <p>If you have any questions, please contact our <a href="mailto:support@ecommerce.com">support team</a></p>
                    <p>&copy; 2024 E-Commerce Platform. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        """;

    public String getOtpEmailTemplate(String name, String otp) {
        return HEADER_HTML +
                "<h2>🔐 Email Verification</h2>" +
                "<p>Dear " + name + ",</p>" +
                "<p>Thank you for registering with our platform. To complete your registration, please use the verification code below:</p>" +
                "<div class=\"otp-container\">" +
                "<p><strong>Your verification code is:</strong></p>" +
                "<div class=\"otp-code\">" + otp + "</div>" +
                "<p><small>This code will expire in 5 minutes</small></p>" +
                "</div>" +
                "<p>If you didn't request this verification, please ignore this email.</p>" +
                "<p>For security reasons, never share this code with anyone.</p>" +
                FOOTER_HTML;
    }

    public String getRegistrationSuccessEmailTemplate(String name) {
        return HEADER_HTML +
                "<h2>🎉 Welcome to E-Commerce Platform!</h2>" +
                "<p>Dear " + name + ",</p>" +
                "<p>Congratulations! Your account has been successfully verified and activated.</p>" +
                "<p>You can now enjoy all the features of our platform:</p>" +
                "<ul>" +
                "<li>🛒 Browse and purchase products</li>" +
                "<li>💳 Secure payment processing</li>" +
                "<li>📦 Order tracking and management</li>" +
                "<li>⭐ Product reviews and ratings</li>" +
                "<li>🔔 Personalized notifications</li>" +
                "</ul>" +
                "<p>Start exploring our amazing collection of products today!</p>" +
                "<a href=\"#\" class=\"button\">Start Shopping</a>" +
                FOOTER_HTML;
    }

    public String getSellerApprovalEmailTemplate(String name, boolean approved) {
        return getSellerApprovalEmailTemplate(name, approved, null);
    }
    
    public String getSellerApprovalEmailTemplate(String name, boolean approved, String rejectionReason) {
        if (approved) {
            return HEADER_HTML +
                    "<h2>🎊 Seller Account Approved!</h2>" +
                    "<p>Dear " + name + ",</p>" +
                    "<p class=\"status-approved\">Congratulations! Your seller account has been approved.</p>" +
                    "<p>You can now start building your online store:</p>" +
                    "<ul>" +
                    "<li>📝 List your products</li>" +
                    "<li>📊 Manage your inventory</li>" +
                    "<li>💰 Track your sales</li>" +
                    "<li>📈 View analytics and reports</li>" +
                    "<li>💬 Communicate with customers</li>" +
                    "</ul>" +
                    "<p>We're excited to have you as part of our seller community!</p>" +
                    "<a href=\"#\" class=\"button\">Access Seller Dashboard</a>" +
                    FOOTER_HTML;
        } else {
            return HEADER_HTML +
                    "<h2>📋 Seller Account Application</h2>" +
                    "<p>Dear " + name + ",</p>" +
                    "<p class=\"status-rejected\">We regret to inform you that your seller account application has been rejected.</p>" +
                    (rejectionReason != null && !rejectionReason.trim().isEmpty() ? 
                        "<div style=\"background-color: #f8f9fa; border-left: 4px solid #dc3545; padding: 15px; margin: 15px 0; border-radius: 4px;\">" +
                        "<h4 style=\"color: #dc3545; margin: 0 0 10px 0;\">Reason for Rejection:</h4>" +
                        "<p style=\"margin: 0; color: #495057;\">" + rejectionReason + "</p>" +
                        "</div>" :
                        "<p>This decision was made after careful review of your application. Common reasons for rejection include:</p>" +
                        "<ul>" +
                        "<li>Incomplete business information</li>" +
                        "<li>Missing required documents</li>" +
                        "<li>Policy compliance issues</li>" +
                        "</ul>") +
                    "<p>If you believe this is an error or would like to reapply, please contact our support team for assistance.</p>" +
                    "<a href=\"mailto:support@ecommerce.com\" class=\"button\">Contact Support</a>" +
                    FOOTER_HTML;
        }
    }

    public String getOrderStatusEmailTemplate(String customerName, Long orderId, String status, String trackingNumber) {
        String statusIcon = getStatusIcon(status);
        String statusColor = getStatusColor(status);
        
        return HEADER_HTML +
                "<h2>" + statusIcon + " Order Update</h2>" +
                "<p>Dear " + customerName + ",</p>" +
                "<p>Your order status has been updated:</p>" +
                "<div class=\"order-details\">" +
                "<h3>Order #" + orderId + "</h3>" +
                "<p><strong>Status:</strong> <span style=\"color: " + statusColor + "\">" + status + "</span></p>" +
                (trackingNumber != null ? "<div class=\"tracking-info\"><strong>Tracking Number:</strong> " + trackingNumber + "</div>" : "") +
                "</div>" +
                "<p>You can track your order anytime in your account dashboard.</p>" +
                "<a href=\"#\" class=\"button\">View Order Details</a>" +
                FOOTER_HTML;
    }

    public String getPaymentConfirmationEmailTemplate(String customerName, String amount, String paymentMethod, String transactionId) {
        return HEADER_HTML +
                "<h2>💳 Payment Confirmed</h2>" +
                "<p>Dear " + customerName + ",</p>" +
                "<p>Your payment has been successfully processed!</p>" +
                "<div class=\"order-details\">" +
                "<h3>Payment Details</h3>" +
                "<p><strong>Amount:</strong> $" + amount + "</p>" +
                "<p><strong>Payment Method:</strong> " + paymentMethod + "</p>" +
                "<p><strong>Transaction ID:</strong> " + transactionId + "</p>" +
                "<p><strong>Date:</strong> " + java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("MMM dd, yyyy 'at' hh:mm a")) + "</p>" +
                "</div>" +
                "<p>Thank you for your purchase! Your order is being processed and you'll receive updates soon.</p>" +
                "<a href=\"#\" class=\"button\">View Order Status</a>" +
                FOOTER_HTML;
    }

    private String getStatusIcon(String status) {
        return switch (status.toUpperCase()) {
            case "PENDING" -> "⏳";
            case "CONFIRMED" -> "✅";
            case "PROCESSING" -> "🔄";
            case "SHIPPED" -> "🚚";
            case "DELIVERED" -> "📦";
            case "CANCELLED" -> "❌";
            default -> "📋";
        };
    }

    private String getStatusColor(String status) {
        return switch (status.toUpperCase()) {
            case "PENDING" -> "#ffc107";
            case "CONFIRMED" -> "#28a745";
            case "PROCESSING" -> "#17a2b8";
            case "SHIPPED" -> "#007bff";
            case "DELIVERED" -> "#28a745";
            case "CANCELLED" -> "#dc3545";
            default -> "#6c757d";
        };
    }
}
