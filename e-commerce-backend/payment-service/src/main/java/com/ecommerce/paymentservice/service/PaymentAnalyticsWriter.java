package com.ecommerce.paymentservice.service;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class PaymentAnalyticsWriter {

    private final JdbcTemplate externalOrdersJdbcTemplate;

    public void recordPaymentStatus(String eventId,
                                    Long sellerId,
                                    Long productId,
                                    Long categoryId,
                                    LocalDate date,
                                    BigDecimal paidAmount,
                                    BigDecimal failedAmount) {
        if (eventId == null || eventId.isBlank() || sellerId == null || date == null) {
            return;
        }

        BigDecimal paid = paidAmount == null ? BigDecimal.ZERO : paidAmount;
        BigDecimal failed = failedAmount == null ? BigDecimal.ZERO : failedAmount;

        try {
            externalOrdersJdbcTemplate.update(
                    "INSERT IGNORE INTO sales_agg_event_log (event_id, event_type) VALUES (?, ?)",
                    eventId, "PAYMENT_STATUS"
            );
        } catch (Exception ignore) {}

        externalOrdersJdbcTemplate.update(
                "INSERT INTO sales_daily_agg (agg_date, seller_id, product_id, category_id, payments_paid, payments_failed) " +
                        "VALUES (?, ?, ?, ?, ?, ?) " +
                        "ON DUPLICATE KEY UPDATE payments_paid = payments_paid + VALUES(payments_paid), payments_failed = payments_failed + VALUES(payments_failed)",
                date, sellerId, productId, categoryId, paid, failed
        );
    }
}


