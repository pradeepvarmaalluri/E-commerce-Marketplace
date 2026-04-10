package com.ecommerce.paymentservice.service;

import com.ecommerce.paymentservice.entity.Payment;
import com.ecommerce.paymentservice.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class RefundNotificationScheduler {

    private final PaymentRepository paymentRepository;
    private final EmailService emailService;

    // Runs every minute to pick up newly-refunded payments and send an email once
    @Scheduled(fixedDelay = 60000)
    @Transactional
    public void sendRefundProcessedEmails() {
        List<Payment> refunded = paymentRepository.findAll().stream()
                .filter(p -> p.getStatus() == Payment.PaymentStatus.REFUNDED)
                .filter(p -> p.getRefundEmailSent() == null || !p.getRefundEmailSent())
                .toList();

        for (Payment p : refunded) {
            try {
                if (p.getCustomerEmail() != null && !p.getCustomerEmail().isBlank()) {
                    String subject = "Refund Processed for Order #" + p.getOrderId();
                    String body = "Dear " + (p.getCustomerName() != null ? p.getCustomerName() : "Customer") + ",\n\n"
                            + "Your refund for order #" + p.getOrderId() + " has been processed successfully.\n"
                            + "Amount: " + p.getAmount() + "\n\nRegards.";
                    emailService.sendSimpleEmail(p.getCustomerEmail(), subject, body);
                }
                p.setRefundEmailSent(true);
                paymentRepository.save(p);
            } catch (Exception ex) {
                log.warn("Failed to send refund processed email for payment {}: {}", p.getId(), ex.getMessage());
            }
        }
    }
}


