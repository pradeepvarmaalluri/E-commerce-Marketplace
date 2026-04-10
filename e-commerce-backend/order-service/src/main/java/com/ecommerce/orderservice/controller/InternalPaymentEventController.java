//package com.ecommerce.orderservice.controller;
//
//import com.ecommerce.orderservice.service.AggregationService;
//import lombok.Data;
//import lombok.RequiredArgsConstructor;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.PostMapping;
//import org.springframework.web.bind.annotation.RequestBody;
//import org.springframework.web.bind.annotation.RequestMapping;
//import org.springframework.web.bind.annotation.RestController;
//
//import java.math.BigDecimal;
//import java.time.LocalDate;
//
//@RestController
//@RequestMapping("/internal/payment-events")
//@RequiredArgsConstructor
//public class InternalPaymentEventController {
//
//    private final AggregationService aggregationService;
//
//    @PostMapping("/status")
//    public ResponseEntity<Void> onPaymentStatus(@RequestBody PaymentStatusEvent event) {
//        aggregationService.applyPaymentStatusDelta(
//                event.getSellerId(), event.getProductId(), event.getCategoryId(),
//                event.getDate(), event.getPaidAmount(), event.getFailedAmount(), event.getEventId()
//        );
//        return ResponseEntity.accepted().build();
//    }
//
//    @Data
//    public static class PaymentStatusEvent {
//        private String eventId;
//        private Long sellerId;
//        private Long productId;
//        private Long categoryId;
//        private LocalDate date;
//        private BigDecimal paidAmount;
//        private BigDecimal failedAmount;
//    }
//}
//
//
