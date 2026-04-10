package com.ecommerce.orderservice.service;

import com.ecommerce.orderservice.dto.ReturnActionResponse;
import com.ecommerce.orderservice.dto.ReturnCreateRequest;
import com.ecommerce.orderservice.dto.ReturnProcessRequest;
import com.ecommerce.orderservice.entity.Order;
import com.ecommerce.orderservice.entity.OrderItem;
import com.ecommerce.orderservice.entity.ReturnRequest;
import com.ecommerce.orderservice.repository.OrderRepository;
import com.ecommerce.orderservice.repository.ReturnRequestRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@Slf4j
@RequiredArgsConstructor
public class ReturnService {

    private final OrderRepository orderRepository;
    private final ReturnRequestRepository returnRequestRepository;
    private final JdbcTemplate jdbcTemplate;
    private final EmailService emailService;

    public Page<ReturnRequest> getSellerReturns(Long sellerId, int page, int size, String sortBy, String sortDir, String status) {
        // Create sort direction
        Sort.Direction direction = sortDir.equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC;
        
        // Create pageable with sorting
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));
        
        // Filter by status if provided
        if (status != null && !status.trim().isEmpty()) {
            try {
                ReturnRequest.ReturnStatus returnStatus = ReturnRequest.ReturnStatus.valueOf(status.toUpperCase());
                return returnRequestRepository.findBySellerIdAndStatusOrderByRequestedAtAsc(sellerId, returnStatus, pageable);
            } catch (IllegalArgumentException e) {
                log.warn("Invalid status filter: {}", status);
                // Fall back to all returns if invalid status
                return returnRequestRepository.findBySellerIdOrderByRequestedAtAsc(sellerId, pageable);
            }
        }
        
        return returnRequestRepository.findBySellerIdOrderByRequestedAtAsc(sellerId, pageable);
    }

    @Transactional
    public ReturnActionResponse requestReturn(Long orderId, Long buyerId, ReturnCreateRequest request) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (order.getStatus() != Order.OrderStatus.DELIVERED) {
            throw new RuntimeException("Return can only be requested for delivered orders");
        }

        OrderItem orderItem = order.getOrderItems().stream()
                .filter(oi -> oi.getId().equals(request.getOrderItemId()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Order item not found"));

        ReturnRequest rr = new ReturnRequest();
        rr.setOrder(order);
        rr.setOrderItemId(orderItem.getId());
        rr.setProductId(orderItem.getProductId());
        rr.setBuyerId(buyerId);
        rr.setSellerId(orderItem.getSellerId());
        rr.setReason(request.getReason());
        rr.setStatus(ReturnRequest.ReturnStatus.REQUESTED);
        rr.setRequestedAt(LocalDateTime.now());
        rr = returnRequestRepository.save(rr);

        order.setStatus(Order.OrderStatus.RETURN_REQUESTED);
        orderRepository.save(order);

        try {
            emailService.sendReturnStartedEmail(order.getCustomerEmail(), order.getId(), orderItem.getId());
        } catch (Exception ex) {
            log.warn("Failed to send return started email: {}", ex.getMessage());
        }

        ReturnActionResponse resp = new ReturnActionResponse();
        resp.setReturnRequestId(rr.getId());
        resp.setStatus(rr.getStatus().name());
        return resp;
    }

    @Transactional
    public ReturnActionResponse approve(Long returnRequestId, Long sellerId) {
        ReturnRequest rr = returnRequestRepository.findById(returnRequestId)
                .orElseThrow(() -> new RuntimeException("Return request not found"));
        if (!rr.getSellerId().equals(sellerId)) {
            throw new RuntimeException("Seller not authorized for this return");
        }
        rr.setStatus(ReturnRequest.ReturnStatus.APPROVED);
        rr.setApprovedAt(LocalDateTime.now());
        rr = returnRequestRepository.save(rr);

        Order order = rr.getOrder();
        try {
            emailService.sendReturnApprovedEmail(order.getCustomerEmail(), order.getId());
        } catch (Exception ex) {
            log.warn("Failed to send return approved email: {}", ex.getMessage());
        }

        ReturnActionResponse resp = new ReturnActionResponse();
        resp.setReturnRequestId(rr.getId());
        resp.setStatus(rr.getStatus().name());
        return resp;
    }

    @Transactional
    public ReturnActionResponse reject(Long returnRequestId, Long sellerId, String reason) {
        ReturnRequest rr = returnRequestRepository.findById(returnRequestId)
                .orElseThrow(() -> new RuntimeException("Return request not found"));
        if (!rr.getSellerId().equals(sellerId)) {
            throw new RuntimeException("Seller not authorized for this return");
        }
        rr.setStatus(ReturnRequest.ReturnStatus.REJECTED);
        rr.setRejectedAt(LocalDateTime.now());
        rr.setReason(reason);
        rr = returnRequestRepository.save(rr);

        Order order = rr.getOrder();

        // If return is rejected, keep the order as DELIVERED (no return in progress)
        try {
            order.setStatus(Order.OrderStatus.DELIVERED);
            orderRepository.save(order);
        } catch (Exception e) {
            log.warn("Failed to update order {} status back to DELIVERED after return rejection: {}", order.getId(), e.getMessage());
        }
        try {
            emailService.sendReturnRejectedEmail(order.getCustomerEmail(), order.getId(), reason);
        } catch (Exception ex) {
            log.warn("Failed to send return rejected email for order {}: {}", order.getId(), ex.getMessage());
        }

        ReturnActionResponse resp = new ReturnActionResponse();
        resp.setReturnRequestId(rr.getId());
        resp.setStatus(rr.getStatus().name());
        return resp;
    }

    @Transactional
    public ReturnActionResponse process(Long returnRequestId, Long sellerId, ReturnProcessRequest request) {
        ReturnRequest rr = returnRequestRepository.findById(returnRequestId)
                .orElseThrow(() -> new RuntimeException("Return request not found"));
        if (!rr.getSellerId().equals(sellerId)) {
            throw new RuntimeException("Seller not authorized for this return");
        }

        rr.setConditionAfterInspection(request.getCondition());
        rr.setStatus(ReturnRequest.ReturnStatus.PROCESSED);
        rr.setProcessedAt(LocalDateTime.now());
        rr = returnRequestRepository.save(rr);

        Order order = rr.getOrder();

        if (request.getCondition() == ReturnRequest.ItemCondition.GOOD) {
            // increment product.stock directly in shared DB
            jdbcTemplate.update("UPDATE product SET quantity = quantity + ? WHERE id = ?", 1, rr.getProductId());
        }

        // set payment status to REFUNDED in shared payments table
        jdbcTemplate.update("UPDATE payment SET status = ? WHERE order_id = ?", "REFUNDED", order.getId());

        order.setStatus(Order.OrderStatus.REFUNDED);
        orderRepository.save(order);

        try {
            emailService.sendReturnProcessedEmail(order.getCustomerEmail(), order.getId());
        } catch (Exception ex) {
            log.warn("Failed to send return processed email: {}", ex.getMessage());
        }

        ReturnActionResponse resp = new ReturnActionResponse();
        resp.setReturnRequestId(rr.getId());
        resp.setStatus(rr.getStatus().name());
        return resp;
    }
}


