package com.ecommerce.orderservice.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

@Service
@RequiredArgsConstructor
@Slf4j
public class AggregationService {

    private final JdbcTemplate jdbcTemplate;

    @Transactional
    public void applyOrderDeliveredDelta(Long sellerId, Long productId, Long categoryId, LocalDate date, int quantity, BigDecimal netAmount, BigDecimal discountAmount, String eventId) {
        upsertEventLog(eventId, "ORDER_DELIVERED");
        String upsert = "INSERT INTO sales_daily_agg (agg_date, seller_id, product_id, category_id, gmv, net_sales, orders_count, items_sold, discounts_total) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) " +
                "ON DUPLICATE KEY UPDATE gmv = gmv + VALUES(gmv), net_sales = net_sales + VALUES(net_sales), orders_count = orders_count + VALUES(orders_count), items_sold = items_sold + VALUES(items_sold), discounts_total = discounts_total + VALUES(discounts_total)";
        jdbcTemplate.update(upsert, date, sellerId, productId, categoryId, netAmount, netAmount, 1, quantity, discountAmount == null ? BigDecimal.ZERO : discountAmount);
    }

    @Transactional
    public void applyOrderRefundedDelta(Long sellerId, Long productId, Long categoryId, LocalDate date, int quantity, BigDecimal refundAmount, String eventId) {
        upsertEventLog(eventId, "ORDER_REFUNDED");
        String upsert = "INSERT INTO sales_daily_agg (agg_date, seller_id, product_id, category_id, refunds_total, orders_count, items_sold) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?) " +
                "ON DUPLICATE KEY UPDATE refunds_total = refunds_total + VALUES(refunds_total), orders_count = GREATEST(0, orders_count - 1), items_sold = GREATEST(0, items_sold - VALUES(items_sold))";
        jdbcTemplate.update(upsert, date, sellerId, productId, categoryId, refundAmount, 1, quantity);
    }

    @Transactional
    public void applyPaymentStatusDelta(Long sellerId, Long productId, Long categoryId, LocalDate date, BigDecimal paidAmount, BigDecimal failedAmount, String eventId) {
        upsertEventLog(eventId, "PAYMENT_STATUS");
        String upsert = "INSERT INTO sales_daily_agg (agg_date, seller_id, product_id, category_id, payments_paid, payments_failed) VALUES (?, ?, ?, ?, ?, ?) " +
                "ON DUPLICATE KEY UPDATE payments_paid = payments_paid + VALUES(payments_paid), payments_failed = payments_failed + VALUES(payments_failed)";
        jdbcTemplate.update(upsert, date, sellerId, productId, categoryId, paidAmount == null ? BigDecimal.ZERO : paidAmount, failedAmount == null ? BigDecimal.ZERO : failedAmount);
    }

    private void upsertEventLog(String eventId, String type) {
        if (eventId == null || eventId.isBlank()) return;
        try {
            jdbcTemplate.update("INSERT IGNORE INTO sales_agg_event_log (event_id, event_type) VALUES (?, ?)", eventId, type);
        } catch (Exception ex) {
            log.warn("Event log insert failed for {}: {}", eventId, ex.getMessage());
        }
    }
}


