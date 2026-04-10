package com.ecommerce.orderservice.dto;

import com.ecommerce.orderservice.entity.ReturnRequest;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class ReturnRequestDto {
    private Long id;
    private Long orderId;
    private Long orderItemId;
    private Long productId;
    private Long buyerId;
    private Long sellerId;
    private String status;
    private String reason;
    private String conditionAfterInspection;
    private LocalDateTime requestedAt;
    private LocalDateTime approvedAt;
    private LocalDateTime rejectedAt;
    private LocalDateTime processedAt;
    
    // Order information without circular reference
    private OrderInfo order;
    
    @Data
    public static class OrderInfo {
        private Long id;
        private Long userId;
        private BigDecimal totalPrice;
        private String status;
        private String shippingAddress;
        private String customerName;
        private String customerEmail;
        private String customerPhone;
        private LocalDateTime orderDate;
        private LocalDateTime confirmedDate;
        private LocalDateTime shippedDate;
        private LocalDateTime deliveredDate;
        private String trackingNumber;
        private String notes;
        private String appliedCouponCode;
        private BigDecimal discountAmount;
        private List<OrderItemInfo> orderItems;
    }
    
    @Data
    public static class OrderItemInfo {
        private Long id;
        private Long productId;
        private Long sellerId;
        private String productName;
        private Integer quantity;
        private BigDecimal price;
    }
    
    public static ReturnRequestDto fromEntity(ReturnRequest returnRequest) {
        ReturnRequestDto dto = new ReturnRequestDto();
        dto.setId(returnRequest.getId());
        dto.setOrderId(returnRequest.getOrder().getId());
        dto.setOrderItemId(returnRequest.getOrderItemId());
        dto.setProductId(returnRequest.getProductId());
        dto.setBuyerId(returnRequest.getBuyerId());
        dto.setSellerId(returnRequest.getSellerId());
        dto.setStatus(returnRequest.getStatus().name());
        dto.setReason(returnRequest.getReason());
        dto.setConditionAfterInspection(returnRequest.getConditionAfterInspection() != null ? 
            returnRequest.getConditionAfterInspection().name() : null);
        dto.setRequestedAt(returnRequest.getRequestedAt());
        dto.setApprovedAt(returnRequest.getApprovedAt());
        dto.setRejectedAt(returnRequest.getRejectedAt());
        dto.setProcessedAt(returnRequest.getProcessedAt());
        
        // Create order info without circular reference
        OrderInfo orderInfo = new OrderInfo();
        orderInfo.setId(returnRequest.getOrder().getId());
        orderInfo.setUserId(returnRequest.getOrder().getUserId());
        orderInfo.setTotalPrice(returnRequest.getOrder().getTotalPrice());
        orderInfo.setStatus(returnRequest.getOrder().getStatus().name());
        orderInfo.setShippingAddress(returnRequest.getOrder().getShippingAddress());
        orderInfo.setCustomerName(returnRequest.getOrder().getCustomerName());
        orderInfo.setCustomerEmail(returnRequest.getOrder().getCustomerEmail());
        orderInfo.setCustomerPhone(returnRequest.getOrder().getCustomerPhone());
        orderInfo.setOrderDate(returnRequest.getOrder().getOrderDate());
        orderInfo.setConfirmedDate(returnRequest.getOrder().getConfirmedDate());
        orderInfo.setShippedDate(returnRequest.getOrder().getShippedDate());
        orderInfo.setDeliveredDate(returnRequest.getOrder().getDeliveredDate());
        orderInfo.setTrackingNumber(returnRequest.getOrder().getTrackingNumber());
        orderInfo.setNotes(returnRequest.getOrder().getNotes());
        orderInfo.setAppliedCouponCode(returnRequest.getOrder().getAppliedCouponCode());
        orderInfo.setDiscountAmount(returnRequest.getOrder().getDiscountAmount());
        
        // Convert order items without circular reference
        if (returnRequest.getOrder().getOrderItems() != null) {
            orderInfo.setOrderItems(returnRequest.getOrder().getOrderItems().stream()
                .map(item -> {
                    OrderItemInfo itemInfo = new OrderItemInfo();
                    itemInfo.setId(item.getId());
                    itemInfo.setProductId(item.getProductId());
                    itemInfo.setSellerId(item.getSellerId());
                    itemInfo.setProductName(item.getProductName());
                    itemInfo.setQuantity(item.getQuantity());
                    itemInfo.setPrice(item.getPrice());
                    return itemInfo;
                })
                .toList());
        }
        
        dto.setOrder(orderInfo);
        return dto;
    }
}
