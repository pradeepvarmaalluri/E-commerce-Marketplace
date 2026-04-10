package com.ecommerce.paymentservice.service;

import com.ecommerce.paymentservice.dto.*;
import com.ecommerce.paymentservice.entity.Payment;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
@Transactional
public class InvoiceService {

    @Autowired
    private JdbcTemplate externalOrdersJdbcTemplate;
    
    @Autowired
    private JavaMailSender mailSender;

    @Value("${invoice.company.name:Your Company Name}")
    private String companyName;

    @Value("${invoice.company.address:Your Company Address}")
    private String companyAddress;

    @Value("${invoice.company.phone:+1-234-567-8900}")
    private String companyPhone;

    @Value("${invoice.company.email:info@yourcompany.com}")
    private String companyEmail;

    @Value("${invoice.email.subject:Your E-Commerce Invoice}")
    private String emailSubject;

    public InvoiceDto generateInvoice(Payment payment) {
        log.info("Generating invoice for payment: {}", payment.getId());

        try {
            // Get order details from Orders DB via JDBC
            OrderDto order = fetchOrderById(payment.getOrderId());

            InvoiceDto invoice = new InvoiceDto();
            invoice.setInvoiceNumber(payment.getInvoiceNumber());
            invoice.setInvoiceDate(payment.getPaymentDate());
            invoice.setCustomerName(payment.getCustomerName());
            invoice.setCustomerEmail(payment.getCustomerEmail());
            invoice.setOrderNumber("ORD-" + order.getId());
            invoice.setPaymentMethod(payment.getPaymentMethod());
            invoice.setTransactionId(payment.getTransactionId());

            // Company details
            invoice.setCompanyName(companyName);
            invoice.setCompanyAddress(companyAddress);
            invoice.setCompanyPhone(companyPhone);
            invoice.setCompanyEmail(companyEmail);

            // Calculate amounts
            BigDecimal subtotal = order.getTotalPrice();
            BigDecimal taxRate = new BigDecimal("0.18"); // 18% GST
            BigDecimal taxAmount = subtotal.multiply(taxRate);
            BigDecimal totalAmount = subtotal.add(taxAmount);

            invoice.setSubtotal(subtotal);
            invoice.setTaxAmount(taxAmount);
            invoice.setTotalAmount(totalAmount);

            // Convert order items to invoice items
            List<InvoiceItemDto> invoiceItems = order.getOrderItems().stream()
                    .map(this::convertToInvoiceItem)
                    .collect(Collectors.toList());
            invoice.setItems(invoiceItems);

            log.info("Invoice generated successfully for payment: {}", payment.getId());
            return invoice;

        } catch (Exception e) {
            log.error("Error generating invoice for payment: {}", payment.getId(), e);
            throw new RuntimeException("Failed to generate invoice", e);
        }
    }

    public void sendInvoiceEmail(InvoiceDto invoice) {
        log.info("Sending invoice email to: {}", invoice.getCustomerEmail());
        
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(invoice.getCustomerEmail());
            helper.setSubject(emailSubject);
            helper.setText(buildInvoiceHtml(invoice), true); // true = HTML content
            
            mailSender.send(message);
            log.info("Invoice email sent successfully to: {}", invoice.getCustomerEmail());
        } catch (MessagingException e) {
            log.error("Error sending invoice email to: {}", invoice.getCustomerEmail(), e);
            throw new RuntimeException("Failed to send invoice email", e);
        }
    }

    private String buildInvoiceHtml(InvoiceDto invoice) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd, yyyy");
        String formattedDate = invoice.getInvoiceDate().format(formatter);
        
        StringBuilder itemsHtml = new StringBuilder();
        for (InvoiceItemDto item : invoice.getItems()) {
            itemsHtml.append("<tr>")
                .append("<td style='padding: 12px; border-bottom: 1px solid #eee;'>").append(item.getProductName()).append("</td>")
                .append("<td style='padding: 12px; border-bottom: 1px solid #eee; text-align: center;'>").append(item.getQuantity()).append("</td>")
                .append("<td style='padding: 12px; border-bottom: 1px solid #eee; text-align: right;'>$").append(item.getUnitPrice()).append("</td>")
                .append("<td style='padding: 12px; border-bottom: 1px solid #eee; text-align: right;'>$").append(item.getTotalPrice()).append("</td>")
                .append("</tr>");
        }
        
        return "<!DOCTYPE html>"
            + "<html>"
            + "<head>"
            + "<meta charset='UTF-8'>"
            + "<title>Invoice</title>"
            + "<style>"
            + "body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }"
            + ".container { max-width: 800px; margin: 0 auto; padding: 20px; }"
            + ".header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #f0f0f0; padding-bottom: 20px; }"
            + ".company-info { margin-bottom: 20px; }"
            + ".invoice-details { margin-bottom: 30px; }"
            + ".invoice-details h2 { color: #2c3e50; }"
            + ".invoice-meta { display: flex; justify-content: space-between; margin-bottom: 20px; }"
            + ".invoice-meta div { flex: 1; }"
            + ".customer-info { margin-bottom: 30px; }"
            + ".customer-info h3 { color: #2c3e50; border-bottom: 1px solid #eee; padding-bottom: 10px; }"
            + "table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }"
            + "th { background-color: #f8f9fa; text-align: left; padding: 12px; border-bottom: 2px solid #dee2e6; }"
            + "td { padding: 12px; border-bottom: 1px solid #eee; }"
            + ".amounts { margin-left: auto; width: 300px; }"
            + ".amount-row { display: flex; justify-content: space-between; padding: 8px 0; }"
            + ".total-row { font-weight: bold; font-size: 1.2em; border-top: 2px solid #dee2e6; padding-top: 10px; }"
            + ".footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; color: #6c757d; font-size: 0.9em; }"
            + "</style>"
            + "</head>"
            + "<body>"
            + "<div class='container'>"
            + "<div class='header'>"
            + "<h1>INVOICE</h1>"
            + "<div class='company-info'>"
            + "<h2>" + companyName + "</h2>"
            + "<p>" + companyAddress + "</p>"
            + "<p>Phone: " + companyPhone + " | Email: " + companyEmail + "</p>"
            + "</div>"
            + "</div>"
            
            + "<div class='invoice-details'>"
            + "<div class='invoice-meta'>"
            + "<div>"
            + "<p><strong>Invoice Number:</strong> " + invoice.getInvoiceNumber() + "</p>"
            + "<p><strong>Invoice Date:</strong> " + formattedDate + "</p>"
            + "<p><strong>Order Number:</strong> " + invoice.getOrderNumber() + "</p>"
            + "</div>"
            + "<div>"
            + "<p><strong>Payment Method:</strong> " + invoice.getPaymentMethod() + "</p>"
            + "<p><strong>Transaction ID:</strong> " + invoice.getTransactionId() + "</p>"
            + "</div>"
            + "</div>"
            + "</div>"
            
            + "<div class='customer-info'>"
            + "<h3>Bill To</h3>"
            + "<p><strong>Name:</strong> " + invoice.getCustomerName() + "</p>"
            + "<p><strong>Email:</strong> " + invoice.getCustomerEmail() + "</p>"
            + "</div>"
            
            + "<table>"
            + "<thead>"
            + "<tr>"
            + "<th>Product</th>"
            + "<th style='text-align: center;'>Quantity</th>"
            + "<th style='text-align: right;'>Unit Price</th>"
            + "<th style='text-align: right;'>Total</th>"
            + "</tr>"
            + "</thead>"
            + "<tbody>"
            + itemsHtml.toString()
            + "</tbody>"
            + "</table>"
            
            + "<div class='amounts'>"
            + "<div class='amount-row'>"
            + "<span>Subtotal:</span>"
            + "<span>$" + invoice.getSubtotal() + "</span>"
            + "</div>"
            + "<div class='amount-row'>"
            + "<span>Tax (18% GST):</span>"
            + "<span>$" + invoice.getTaxAmount() + "</span>"
            + "</div>"
            + "<div class='amount-row total-row'>"
            + "<span>Total Amount:</span>"
            + "<span>$" + invoice.getTotalAmount() + "</span>"
            + "</div>"
            + "</div>"
            
            + "<div class='footer'>"
            + "<p>Thank you for your business!</p>"
            + "<p>This is a computer-generated invoice. No signature is required.</p>"
            + "<p>&copy; " + LocalDateTime.now().getYear() + " " + companyName + ". All rights reserved.</p>"
            + "</div>"
            + "</div>"
            + "</body>"
            + "</html>";
    }

    private InvoiceItemDto convertToInvoiceItem(OrderItemDto orderItem) {
        InvoiceItemDto invoiceItem = new InvoiceItemDto();
        invoiceItem.setProductName("Product " + orderItem.getProductId()); // You might want to fetch actual product name
        invoiceItem.setDescription("Product description");
        invoiceItem.setQuantity(orderItem.getQuantity());
        invoiceItem.setUnitPrice(orderItem.getPrice());
        invoiceItem.setTotalPrice(orderItem.getPrice().multiply(BigDecimal.valueOf(orderItem.getQuantity())));
        return invoiceItem;
    }

    private OrderDto fetchOrderById(Long orderId) {
        String sql = "SELECT id, user_id, total_price, status, shipping_address, customer_name, customer_email, customer_phone, order_date, confirmed_date, shipped_date, delivered_date, tracking_number, notes FROM orders WHERE id = ?";
        OrderDto order = externalOrdersJdbcTemplate.queryForObject(sql, orderRowMapper, orderId);
        List<OrderItemDto> items = externalOrdersJdbcTemplate.query(
                "SELECT id, product_id, quantity, price FROM order_item WHERE order_id = ?",
                orderItemRowMapper,
                orderId
        );
        order.setOrderItems(items);
        return order;
    }

    private final RowMapper<OrderDto> orderRowMapper = (rs, rowNum) -> {
        OrderDto dto = new OrderDto();
        dto.setId(rs.getLong("id"));
        dto.setUserId(rs.getLong("user_id"));
        dto.setTotalPrice(rs.getBigDecimal("total_price"));
        dto.setStatus(rs.getString("status"));
        dto.setShippingAddress(rs.getString("shipping_address"));
        dto.setCustomerName(rs.getString("customer_name"));
        dto.setCustomerEmail(rs.getString("customer_email"));
        dto.setCustomerPhone(rs.getString("customer_phone"));
        dto.setOrderDate(rs.getTimestamp("order_date") != null ? rs.getTimestamp("order_date").toLocalDateTime() : null);
        dto.setConfirmedDate(rs.getTimestamp("confirmed_date") != null ? rs.getTimestamp("confirmed_date").toLocalDateTime() : null);
        dto.setShippedDate(rs.getTimestamp("shipped_date") != null ? rs.getTimestamp("shipped_date").toLocalDateTime() : null);
        dto.setDeliveredDate(rs.getTimestamp("delivered_date") != null ? rs.getTimestamp("delivered_date").toLocalDateTime() : null);
        dto.setTrackingNumber(rs.getString("tracking_number"));
        dto.setNotes(rs.getString("notes"));
        return dto;
    };

    private final RowMapper<OrderItemDto> orderItemRowMapper = (rs, rowNum) -> {
        OrderItemDto dto = new OrderItemDto();
        dto.setId(rs.getLong("id"));
        dto.setProductId(rs.getLong("product_id"));
        dto.setQuantity(rs.getInt("quantity"));
        dto.setPrice(rs.getBigDecimal("price"));
        return dto;
    };

    public String generateInvoiceNumber() {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        return "INV-" + timestamp;
    }
}