package com.ecommerce.paymentservice.service;

import com.ecommerce.paymentservice.dto.*;
import com.ecommerce.paymentservice.entity.Payment;
import com.ecommerce.paymentservice.exception.PaymentException;
import com.ecommerce.paymentservice.repository.PaymentRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import com.itextpdf.text.*;
import com.itextpdf.text.pdf.*;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
@Service
@Slf4j
@Transactional
public class PaymentService {

    @Value("${razorpay.key_id}")
    private String razorpayKeyId;

    @Value("${razorpay.key_secret}")
    private String razorpayKeySecret;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private JdbcTemplate externalOrdersJdbcTemplate;

    @Autowired
    private InvoiceService invoiceService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private PaymentAnalyticsWriter paymentAnalyticsWriter;

    @Autowired
    private RestTemplate restTemplate;

    public String createOrder(PaymentRequestDto paymentRequest) {
        log.info("Creating payment order for order id: {}", paymentRequest.getOrderId());
        try {
            RazorpayClient razorpayClient = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

            JSONObject orderRequest = new JSONObject();
            // Convert amount to paise (multiply by 100) and round to nearest integer
            BigDecimal amountInPaise = paymentRequest.getAmount().multiply(new BigDecimal(100));
            int amountAsInt = amountInPaise.setScale(0, java.math.RoundingMode.HALF_UP).intValue();
            log.info("Payment amount: {} -> {} paise -> {} (rounded)", paymentRequest.getAmount(), amountInPaise, amountAsInt);
            orderRequest.put("amount", amountAsInt); // amount in the smallest currency unit (paise)
            orderRequest.put("currency", paymentRequest.getCurrency());
            orderRequest.put("receipt", "order_rcptid_" + paymentRequest.getOrderId());

            Order order = razorpayClient.orders.create(orderRequest);
            String razorpayOrderId = order.get("id");

            Payment payment = new Payment();
            payment.setOrderId(paymentRequest.getOrderId());
            payment.setUserId(paymentRequest.getUserId());
            payment.setStatus(Payment.PaymentStatus.PENDING);
            payment.setAmount(paymentRequest.getAmount());
            payment.setCurrency(paymentRequest.getCurrency());
            payment.setPaymentDate(LocalDateTime.now());
            payment.setRazorpayOrderId(razorpayOrderId);
            payment.setTransactionId(razorpayOrderId);
            payment.setInvoiceNumber(invoiceService.generateInvoiceNumber());
            payment.setCustomerEmail(paymentRequest.getCustomerEmail());
            payment.setCustomerName(paymentRequest.getCustomerName());
            paymentRepository.save(payment);

            log.info("Payment order created successfully with Razorpay order id: {}", razorpayOrderId);
            return razorpayOrderId;
        } catch (RazorpayException e) {
            log.error("Error creating Razorpay order: {}", e.getMessage());
            throw new PaymentException("Error creating Razorpay order: " + e.getMessage());
        }
    }

    public PaymentResponseDto verifyPayment(PaymentVerificationRequestDto verificationRequest) {
        log.info("Verifying payment for Razorpay order id: {}", verificationRequest.getRazorpayOrderId());
        String razorpayOrderId = verificationRequest.getRazorpayOrderId();
        String razorpayPaymentId = verificationRequest.getRazorpayPaymentId();
        String razorpaySignature = verificationRequest.getRazorpaySignature();

        JSONObject options = new JSONObject();
        options.put("razorpay_order_id", razorpayOrderId);
        options.put("razorpay_payment_id", razorpayPaymentId);
        options.put("razorpay_signature", razorpaySignature);

        boolean isValid;
        try {
            isValid = Utils.verifyPaymentSignature(options, razorpayKeySecret);
        } catch (RazorpayException e) {
            log.error("Error verifying payment signature: {}", e.getMessage());
            throw new PaymentException("Error verifying payment signature: " + e.getMessage());
        }

        Payment payment = paymentRepository.findByTransactionId(razorpayOrderId)
                .orElseThrow(() -> new PaymentException("Payment not found for order id: " + razorpayOrderId));

        if (isValid) {
            log.info("Payment verification successful for Razorpay order id: {}", razorpayOrderId);
            payment.setStatus(Payment.PaymentStatus.SUCCESS);
            payment.setRazorpayPaymentId(razorpayPaymentId);
            payment.setRazorpaySignature(razorpaySignature);
            payment.setPaymentMethod("Razorpay");
            paymentRepository.save(payment);
            updateOrderStatus(payment.getOrderId(), "CONFIRMED");

            // Record payment paid analytics
            try {
                Long sellerId = resolveSellerId(payment.getOrderId());
                Long productId = resolvePrimaryProductId(payment.getOrderId());
                Long categoryId = productId != null ? resolveCategoryId(productId) : null;
                java.time.LocalDate date = java.time.LocalDate.now();
                paymentAnalyticsWriter.recordPaymentStatus(
                        "payment-" + payment.getId() + "-success",
                        sellerId,
                        productId,
                        categoryId,
                        date,
                        payment.getAmount(),
                        java.math.BigDecimal.ZERO
                );
            } catch (Exception ex) {
                log.warn("Failed to record payment success analytics for payment {}: {}", payment.getId(), ex.getMessage());
            }

            // Send invoice email
            try {
                String invoice = invoiceService.generateInvoice(payment).toString();
                String email = payment.getCustomerEmail();
                if (email != null && !email.isBlank()) {
                    String subject = "Invoice " + payment.getInvoiceNumber() + " for Order #" + payment.getOrderId();
                    String body = "Dear " + (payment.getCustomerName() != null ? payment.getCustomerName() : "Customer") + ",\n\n"
                            + "Thank you for your payment. Please find your invoice details below:\n\n"
                            + invoice + "\n\nRegards.";
                    emailService.sendSimpleEmail(email, subject, body);
                }
            } catch (Exception ex) {
                log.warn("Failed to send invoice email for payment {}: {}", payment.getId(), ex.getMessage());
            }
        } else {
            log.warn("Payment verification failed for Razorpay order id: {}", razorpayOrderId);
            payment.setStatus(Payment.PaymentStatus.FAILED);
            paymentRepository.save(payment);
            updateOrderStatus(payment.getOrderId(), "FAILED");

            // Record payment failed analytics
            try {
                Long sellerId = resolveSellerId(payment.getOrderId());
                Long productId = resolvePrimaryProductId(payment.getOrderId());
                Long categoryId = productId != null ? resolveCategoryId(productId) : null;
                java.time.LocalDate date = java.time.LocalDate.now();
                paymentAnalyticsWriter.recordPaymentStatus(
                        "payment-" + payment.getId() + "-failed",
                        sellerId,
                        productId,
                        categoryId,
                        date,
                        java.math.BigDecimal.ZERO,
                        payment.getAmount()
                );
            } catch (Exception ex) {
                log.warn("Failed to record payment failure analytics for payment {}: {}", payment.getId(), ex.getMessage());
            }
        }

        return toDto(payment);
    }

    private void updateOrderStatus(Long orderId, String status) {
        log.info("Updating order status for order id: {} to: {}", orderId, status);
        try {
            externalOrdersJdbcTemplate.update("UPDATE orders SET status = ? WHERE id = ?", status, orderId);
            log.info("Order status updated successfully for order id: {}", orderId);
        } catch (Exception e) {
            log.error("Error updating order status for order id: {} to status: {}. Error: {}", orderId, status, e.getMessage());
            throw new PaymentException("Failed to update order status: " + e.getMessage());
        }
    }

    public String exportPaymentsToCsv() {
        log.info("Exporting all payments to CSV");
        List<Payment> payments = paymentRepository.findAll();
        return convertPaymentsToCsv(payments);
    }

    private String convertPaymentsToCsv(List<Payment> payments) {
        StringWriter stringWriter = new StringWriter();
        PrintWriter printWriter = new PrintWriter(stringWriter);

        // Write header
        printWriter.println("ID,OrderID,TransactionID,Status,Amount,PaymentDate");

        // Write data
        for (Payment payment : payments) {
            printWriter.printf("%d,%d,%s,%s,%s,%s%n",
                    payment.getId(),
                    payment.getOrderId(),
                    payment.getTransactionId(),
                    payment.getStatus(),
                    payment.getAmount().toString(),
                    payment.getPaymentDate().toString());
        }
        return stringWriter.toString();
    }

    // Invoice generation
    public InvoiceDto generateInvoice(Long paymentId) {
        log.info("Generating invoice for payment: {}", paymentId);
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new PaymentException("Payment not found with id: " + paymentId));

        if (payment.getStatus() != Payment.PaymentStatus.SUCCESS) {
            throw new PaymentException("Invoice can only be generated for successful payments");
        }

        return invoiceService.generateInvoice(payment);
    }

    public InvoiceDto getInvoiceByOrderId(Long orderId) {
        log.info("Getting invoice for order: {}", orderId);
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new PaymentException("Payment not found for order id: " + orderId));

        return generateInvoice(payment.getId());
    }

    // Payment statistics
    public PaymentStatsDto getPaymentStats() {
        log.info("Fetching payment statistics");
        List<Payment> allPayments = paymentRepository.findAll();

        PaymentStatsDto stats = new PaymentStatsDto();
        stats.setTotalPayments((long) allPayments.size());

        BigDecimal totalRevenue = allPayments.stream()
                .filter(p -> p.getStatus() == Payment.PaymentStatus.SUCCESS)
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        stats.setTotalRevenue(totalRevenue);

        BigDecimal totalRefunds = allPayments.stream()
                .filter(p -> p.getStatus() == Payment.PaymentStatus.REFUNDED)
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        stats.setTotalRefunds(totalRefunds);

        Map<String, Long> paymentsByStatus = allPayments.stream()
                .collect(Collectors.groupingBy(
                    payment -> payment.getStatus().toString(),
                    Collectors.counting()
                ));
        stats.setPaymentsByStatus(paymentsByStatus);

        stats.setSuccessfulPayments(paymentsByStatus.getOrDefault("SUCCESS", 0L));
        stats.setFailedPayments(paymentsByStatus.getOrDefault("FAILED", 0L));
        stats.setPendingPayments(paymentsByStatus.getOrDefault("PENDING", 0L));

        return stats;
    }

    public PaymentStatsDto getPaymentStatsForSeller(Long sellerId) {
        log.info("Fetching payment statistics for seller: {}", sellerId);
        // This would need to be implemented based on how you want to track seller payments
        // For now, returning all payment stats
        return getPaymentStats();
    }

    // Refund functionality
    @Transactional
    public PaymentResponseDto processRefund(Long paymentId, BigDecimal refundAmount) {
        log.info("Processing refund for payment: {} amount: {}", paymentId, refundAmount);
        
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new PaymentException("Payment not found with id: " + paymentId));

        if (payment.getStatus() != Payment.PaymentStatus.SUCCESS) {
            throw new PaymentException("Refund can only be processed for successful payments");
        }

        if (refundAmount.compareTo(payment.getAmount()) > 0) {
            throw new PaymentException("Refund amount cannot exceed payment amount");
        }

        try {
            RazorpayClient razorpayClient = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
            
            JSONObject refundRequest = new JSONObject();
            refundRequest.put("amount", refundAmount.multiply(new BigDecimal(100))); // Convert to paise
            refundRequest.put("speed", "optimum");
            refundRequest.put("notes", "Refund for payment " + paymentId);

            razorpayClient.payments.refund(payment.getRazorpayPaymentId(), refundRequest);
            
            payment.setStatus(Payment.PaymentStatus.REFUNDED);
            paymentRepository.save(payment);

            // Publish payment refunded event to order-service for analytics delta
            try {
                String url = "lb://order-service/internal/payment-events/status";
                java.util.Map<String, Object> payload = new java.util.HashMap<>();
                payload.put("eventId", "payment-" + payment.getId() + "-refunded");
                payload.put("sellerId", resolveSellerId(payment.getOrderId()));
                Long productId = resolvePrimaryProductId(payment.getOrderId());
                payload.put("productId", productId);
                payload.put("categoryId", productId != null ? resolveCategoryId(productId) : null);
                payload.put("date", java.time.LocalDate.now());
                payload.put("paidAmount", java.math.BigDecimal.ZERO);
                payload.put("failedAmount", java.math.BigDecimal.ZERO);
                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);
                restTemplate.postForEntity(url, new HttpEntity<>(payload, headers), Void.class);
            } catch (Exception ex) {
                log.warn("Failed to publish payment refunded event: {}", ex.getMessage());
            }

            log.info("Refund processed successfully for payment: {}", paymentId);
            return toDto(payment);

        } catch (RazorpayException e) {
            log.error("Error processing refund: {}", e.getMessage());
            throw new PaymentException("Error processing refund: " + e.getMessage());
        }
    }

    private Long resolveSellerId(Long orderId) {
        try {
            return externalOrdersJdbcTemplate.queryForObject("SELECT oi.seller_id FROM order_item oi JOIN orders o ON o.id = oi.order_id WHERE o.id = ? LIMIT 1", Long.class, orderId);
        } catch (Exception ex) {
            return null;
        }
    }

    private Long resolvePrimaryProductId(Long orderId) {
        try {
            return externalOrdersJdbcTemplate.queryForObject("SELECT oi.product_id FROM order_item oi WHERE oi.order_id = ? LIMIT 1", Long.class, orderId);
        } catch (Exception ex) {
            return null;
        }
    }

    private Long resolveCategoryId(Long productId) {
        try {
            return externalOrdersJdbcTemplate.queryForObject("SELECT category_id FROM product WHERE id = ?", Long.class, productId);
        } catch (Exception ex) {
            return null;
        }
    }

    // Get payments by user
    public List<PaymentResponseDto> getPaymentsByUser(Long userId) {
        log.info("Fetching payments for user: {}", userId);
        List<Payment> payments = paymentRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return payments.stream().map(this::toDto).collect(Collectors.toList());
    }

    private PaymentResponseDto toDto(Payment payment) {
        PaymentResponseDto dto = new PaymentResponseDto();
        dto.setId(payment.getId());
        dto.setOrderId(payment.getOrderId());
        dto.setTransactionId(payment.getTransactionId());
        dto.setStatus(payment.getStatus() != null ? payment.getStatus().toString() : null);
        dto.setAmount(payment.getAmount());
        dto.setPaymentDate(payment.getPaymentDate());
        return dto;
    }
    
    public byte[] exportPaymentsToPdf() {
        log.info("Exporting all payments to PDF");

        List<Payment> payments = paymentRepository.findAll();

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 36, 36, 54, 36);
            PdfWriter.getInstance(document, baos);
            document.open();

            // Title
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, BaseColor.BLACK);
            Paragraph title = new Paragraph("Payment Report", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);
            document.add(Chunk.NEWLINE);

            // Table
            PdfPTable table = new PdfPTable(6);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{1.5f, 2.5f, 3.5f, 2.5f, 2f, 3f});

            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, BaseColor.WHITE);
            BaseColor headerBg = new BaseColor(45, 55, 72); // dark gray-blue

            String[] headers = {"ID", "Order ID", "Status", "Amount", "Currency", "Date"};
            for (String header : headers) {
                PdfPCell cell = new PdfPCell(new Phrase(header, headerFont));
                cell.setBackgroundColor(headerBg);
                cell.setPadding(6);
                cell.setHorizontalAlignment(Element.ALIGN_CENTER);
                table.addCell(cell);
            }

            Font cellFont = FontFactory.getFont(FontFactory.HELVETICA, 11, BaseColor.BLACK);
            DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

            for (Payment payment : payments) {
                table.addCell(new Phrase(String.valueOf(payment.getId()), cellFont));
                table.addCell(new Phrase(String.valueOf(payment.getOrderId()), cellFont));
                table.addCell(new Phrase(payment.getStatus().name(), cellFont));
                table.addCell(new Phrase(payment.getAmount().toPlainString(), cellFont));
                table.addCell(new Phrase(payment.getCurrency(), cellFont));
                table.addCell(new Phrase(payment.getPaymentDate() != null ? fmt.format(payment.getPaymentDate()) : "-", cellFont));
            }

            document.add(table);
            document.close();

            log.info("Payment PDF export completed successfully");
            return baos.toByteArray();

        } catch (Exception e) {
            log.error("Error generating PDF export for payments", e);
            throw new PaymentException("Failed to generate PDF: " + e.getMessage());
        }
    }
    
    public byte[] generateInvoicePdfByOrderId(Long orderId) {
        log.info("Generating PDF invoice for order ID: {}", orderId);

        // Fetch payment using orderId
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new PaymentException("Payment not found for order ID: " + orderId));

        if (payment.getStatus() != Payment.PaymentStatus.SUCCESS) {
            throw new PaymentException("Invoice can only be generated for successful payments");
        }

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 36, 36, 54, 36);
            PdfWriter.getInstance(document, baos);
            document.open();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, BaseColor.BLACK);
            Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 12, BaseColor.DARK_GRAY);

            Paragraph title = new Paragraph("Payment Invoice", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);
            document.add(Chunk.NEWLINE);

            // Invoice Details Table
            PdfPTable details = new PdfPTable(2);
            details.setWidthPercentage(100);
            details.setSpacingBefore(10);

            details.addCell(getCell("Invoice Number:", PdfPCell.ALIGN_LEFT, true));
            details.addCell(getCell(payment.getInvoiceNumber(), PdfPCell.ALIGN_LEFT, false));

            details.addCell(getCell("Customer Name:", PdfPCell.ALIGN_LEFT, true));
            details.addCell(getCell(payment.getCustomerName() != null ? payment.getCustomerName() : "-", PdfPCell.ALIGN_LEFT, false));

            details.addCell(getCell("Email:", PdfPCell.ALIGN_LEFT, true));
            details.addCell(getCell(payment.getCustomerEmail() != null ? payment.getCustomerEmail() : "-", PdfPCell.ALIGN_LEFT, false));

            details.addCell(getCell("Order ID:", PdfPCell.ALIGN_LEFT, true));
            details.addCell(getCell(String.valueOf(payment.getOrderId()), PdfPCell.ALIGN_LEFT, false));

            details.addCell(getCell("Payment Date:", PdfPCell.ALIGN_LEFT, true));
            details.addCell(getCell(payment.getPaymentDate() != null ? payment.getPaymentDate().toString() : "-", PdfPCell.ALIGN_LEFT, false));

            details.addCell(getCell("Amount:", PdfPCell.ALIGN_LEFT, true));
            details.addCell(getCell("₹ " + payment.getAmount().toPlainString(), PdfPCell.ALIGN_LEFT, false));

            details.addCell(getCell("Status:", PdfPCell.ALIGN_LEFT, true));
            details.addCell(getCell(payment.getStatus().name(), PdfPCell.ALIGN_LEFT, false));

            document.add(details);
            document.add(Chunk.NEWLINE);

            Paragraph thankYou = new Paragraph("Thank you for your purchase!", subFont);
            thankYou.setAlignment(Element.ALIGN_CENTER);
            document.add(thankYou);

            document.close();
            return baos.toByteArray();

        } catch (Exception e) {
            log.error("Error generating invoice PDF: {}", e.getMessage());
            throw new PaymentException("Failed to generate invoice PDF: " + e.getMessage());
        }
    }

   


    private PdfPCell getCell(String text, int alignment, boolean bold) {
        Font font = FontFactory.getFont(FontFactory.HELVETICA, 11, bold ? Font.BOLD : Font.NORMAL);
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setPadding(6);
        cell.setHorizontalAlignment(alignment);
        cell.setBorder(Rectangle.NO_BORDER);
        return cell;
    }

}
