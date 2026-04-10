package com.ecommerce.productservice.util;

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
                .product-details {
                    background-color: #f8f9fa;
                    border-radius: 8px;
                    padding: 20px;
                    margin: 20px 0;
                }
                .product-details h3 {
                    margin: 0 0 15px 0;
                    color: #2c3e50;
                }
                .product-details p {
                    margin: 5px 0;
                    font-size: 14px;
                }
                .notification-icon {
                    color: #17a2b8;
                    font-size: 48px;
                    text-align: center;
                    margin: 20px 0;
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

    public String getProductNotificationEmailTemplate(String customerName, String productName, String action) {
        String actionIcon = getActionIcon(action);
        String actionText = getActionText(action);
        
        return HEADER_HTML +
                "<div class=\"notification-icon\">" + actionIcon + "</div>" +
                "<h2>📦 Product " + actionText + "</h2>" +
                "<p>Dear " + customerName + ",</p>" +
                "<p>We have an update about a product you're interested in:</p>" +
                "<div class=\"product-details\">" +
                "<h3>" + productName + "</h3>" +
                "<p><strong>Status:</strong> " + actionText + "</p>" +
                "<p><strong>Date:</strong> " + java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("MMM dd, yyyy 'at' hh:mm a")) + "</p>" +
                "</div>" +
                "<p>Check out our latest products and don't miss any updates!</p>" +
                "<a href=\"#\" class=\"button\">View Product</a>" +
                FOOTER_HTML;
    }

    private String getActionIcon(String action) {
        return switch (action.toLowerCase()) {
            case "added" -> "🆕";
            case "updated" -> "🔄";
            case "back in stock" -> "📦";
            case "price dropped" -> "💰";
            case "discontinued" -> "❌";
            default -> "📋";
        };
    }

    private String getActionText(String action) {
        return switch (action.toLowerCase()) {
            case "added" -> "Added";
            case "updated" -> "Updated";
            case "back in stock" -> "Back in Stock";
            case "price dropped" -> "Price Dropped";
            case "discontinued" -> "Discontinued";
            default -> action;
        };
    }
}
