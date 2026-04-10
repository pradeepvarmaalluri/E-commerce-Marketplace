package com.ecommerce.paymentservice.controller;

import com.ecommerce.paymentservice.dto.*;
import com.ecommerce.paymentservice.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/create-order")
    public ResponseEntity<ApiResponse<?>> createOrder(@Valid @RequestBody PaymentRequestDto paymentRequest) {
        String orderId = paymentService.createOrder(paymentRequest);
        ApiResponse<?> response = new ApiResponse<>(true, "Razorpay order created successfully.", Collections.singletonMap("orderId", orderId));
        return ResponseEntity.ok(response);
    }

    @PostMapping("/verify")
    public ResponseEntity<ApiResponse<PaymentResponseDto>> verifyPayment(@Valid @RequestBody PaymentVerificationRequestDto verificationRequest) {
        PaymentResponseDto paymentResponse = paymentService.verifyPayment(verificationRequest);
        ApiResponse<PaymentResponseDto> response = new ApiResponse<>(true, "Payment verified successfully.", paymentResponse);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/export/csv")
    public ResponseEntity<String> exportPaymentsToCsv() {
        String csvData = paymentService.exportPaymentsToCsv();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.TEXT_PLAIN);
        headers.setContentDispositionFormData("attachment", "payments.csv");
        return ResponseEntity.ok().headers(headers).body(csvData);
    }

    // Invoice generation endpoints
    @GetMapping("/{paymentId}/invoice")
    public ResponseEntity<ApiResponse<InvoiceDto>> generateInvoice(@PathVariable Long paymentId) {
        InvoiceDto invoice = paymentService.generateInvoice(paymentId);
        ApiResponse<InvoiceDto> response = new ApiResponse<>(true, "Invoice generated successfully.", invoice);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/order/{orderId}/invoice")
    public ResponseEntity<ApiResponse<InvoiceDto>> getInvoiceByOrderId(@PathVariable Long orderId) {
        InvoiceDto invoice = paymentService.getInvoiceByOrderId(orderId);
        ApiResponse<InvoiceDto> response = new ApiResponse<>(true, "Invoice retrieved successfully.", invoice);
        return ResponseEntity.ok(response);
    }

    // Payment statistics endpoints
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<PaymentStatsDto>> getPaymentStats() {
        PaymentStatsDto stats = paymentService.getPaymentStats();
        ApiResponse<PaymentStatsDto> response = new ApiResponse<>(true, "Payment statistics retrieved successfully.", stats);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/seller/{sellerId}/stats")
    public ResponseEntity<ApiResponse<PaymentStatsDto>> getPaymentStatsForSeller(@PathVariable Long sellerId) {
        PaymentStatsDto stats = paymentService.getPaymentStatsForSeller(sellerId);
        ApiResponse<PaymentStatsDto> response = new ApiResponse<>(true, "Seller payment statistics retrieved successfully.", stats);
        return ResponseEntity.ok(response);
    }

    // User payment history
    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<PaymentResponseDto>>> getPaymentsByUser(@PathVariable Long userId) {
        List<PaymentResponseDto> payments = paymentService.getPaymentsByUser(userId);
        ApiResponse<List<PaymentResponseDto>> response = new ApiResponse<>(true, "User payments retrieved successfully.", payments);
        return ResponseEntity.ok(response);
    }

    // Refund functionality
    @PostMapping("/{paymentId}/refund")
    public ResponseEntity<ApiResponse<PaymentResponseDto>> processRefund(
            @PathVariable Long paymentId,
            @RequestParam BigDecimal refundAmount) {
        PaymentResponseDto payment = paymentService.processRefund(paymentId, refundAmount);
        ApiResponse<PaymentResponseDto> response = new ApiResponse<>(true, "Refund processed successfully.", payment);
        return ResponseEntity.ok(response);
    }
    
 // PDF Export - All Payments
    @GetMapping("/export/pdf")
    public ResponseEntity<byte[]> exportPaymentsToPdf() {
        byte[] pdfData = paymentService.exportPaymentsToPdf();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "payments.pdf");
        return ResponseEntity.ok().headers(headers).body(pdfData);
    }

    // PDF Invoice for a Specific Payment
    @GetMapping("/order/{orderId}/invoice/pdf")
    public ResponseEntity<byte[]> downloadInvoicePdfByOrder(@PathVariable Long orderId) {
        byte[] pdfData = paymentService.generateInvoicePdfByOrderId(orderId);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", "invoice_order_" + orderId + ".pdf");
        return ResponseEntity.ok().headers(headers).body(pdfData);
    }


}
