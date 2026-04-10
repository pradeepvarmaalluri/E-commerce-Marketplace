package com.ecommerce.orderservice.service;

import com.ecommerce.orderservice.dto.*;
import com.ecommerce.orderservice.entity.Order;
import com.ecommerce.orderservice.entity.OrderItem;
import com.ecommerce.orderservice.exception.ResourceNotFoundException;
import com.ecommerce.orderservice.repository.OrderRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
 
import com.lowagie.text.*;
import com.lowagie.text.pdf.*;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.awt.Color;

 

import java.io.PrintWriter;
import java.io.StringWriter;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Slf4j
@Transactional
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private EmailService emailService;

    

    private final RowMapper<ProductDto> productRowMapper = (rs, rowNum) -> {
        ProductDto dto = new ProductDto();
        dto.setId(rs.getLong("id"));
        dto.setName(rs.getString("name"));
        dto.setPrice(rs.getBigDecimal("price"));
        dto.setQuantity(rs.getInt("quantity"));
        dto.setSellerId(rs.getLong("seller_id"));
        // Try to get first image from product_image table or JSON column if present
        try {
            String img = null;
            try {
                img = rs.getString("image_url");
            } catch (Exception ignore) {}
            dto.setImageUrl(img);
        } catch (Exception ignore) {}
        return dto;
    };

    @Autowired
    private AggregationService aggregationService;

    private ProductDto fetchProductById(Long productId) {
        // Strategy 1: product_images table with image_url column
        try {
            ProductDto dto = jdbcTemplate.queryForObject(
                    "SELECT p.id, p.name, p.price, p.quantity, p.seller_id, (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.sort_order ASC LIMIT 1) AS image_url FROM product p WHERE p.id = ?",
                    productRowMapper,
                    productId
            );
            if (dto != null && dto.getImageUrl() != null) return dto;
        } catch (Exception ignore) {}

        // Strategy 2: element collection table product_image_urls with column image_urls
        try {
            ProductDto dto = jdbcTemplate.queryForObject(
                    "SELECT p.id, p.name, p.price, p.quantity, p.seller_id, (SELECT pi.image_urls FROM product_image_urls pi WHERE pi.product_id = p.id LIMIT 1) AS image_url FROM product p WHERE p.id = ?",
                    productRowMapper,
                    productId
            );
            if (dto != null && dto.getImageUrl() != null) return dto;
        } catch (Exception ignore) {}

        // Strategy 3: JSON array column product.image_urls (MySQL/MariaDB JSON); extract first entry
        try {
            ProductDto dto = jdbcTemplate.queryForObject(
                    "SELECT p.id, p.name, p.price, p.quantity, p.seller_id, JSON_UNQUOTE(JSON_EXTRACT(p.image_urls, '$[0]')) AS image_url FROM product p WHERE p.id = ?",
                    productRowMapper,
                    productId
            );
            if (dto != null) return dto;
        } catch (Exception ignore) {}

        // Fallback: minimal fields only
        return jdbcTemplate.queryForObject(
                "SELECT id, name, price, quantity, seller_id FROM product WHERE id = ?",
                productRowMapper,
                productId
        );
    }

    public Page<OrderDto> getAllOrders(Specification<Order> spec, Pageable pageable) {
        log.info("Fetching all orders");
        return orderRepository.findAll(spec, pageable).map(this::toDto);
    }

    public OrderDto getOrderById(Long id) {
        log.info("Fetching order by id: {}", id);
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
        return toDto(order);
    }

    public OrderDto createOrder(OrderDto orderDto) {
        log.info("Creating order for user: {}", orderDto.getUserId());

        // Validate products and calculate total price
        BigDecimal subtotal = BigDecimal.ZERO;
        for (OrderItemDto itemDto : orderDto.getOrderItems()) {
            log.info("Checking product details for product id: {}", itemDto.getProductId());
            ProductDto product = fetchProductById(itemDto.getProductId());
            if (product.getQuantity() < itemDto.getQuantity()) {
                log.warn("Not enough stock for product id: {}", itemDto.getProductId());
                throw new RuntimeException("Not enough stock for product id: " + itemDto.getProductId());
            }
            subtotal = subtotal.add(product.getPrice().multiply(BigDecimal.valueOf(itemDto.getQuantity())));
        }

        BigDecimal finalTotalPrice = subtotal;
        if (orderDto.getDiscountAmount() != null && orderDto.getDiscountAmount().compareTo(BigDecimal.ZERO) > 0) {
            finalTotalPrice = subtotal.subtract(orderDto.getDiscountAmount());
        }
        orderDto.setTotalPrice(finalTotalPrice);

        Order order = toEntity(orderDto);
        order.setOrderDate(LocalDateTime.now());
        order.setStatus(Order.OrderStatus.PENDING);
        order.setAppliedCouponCode(orderDto.getAppliedCouponCode());
        order.setDiscountAmount(orderDto.getDiscountAmount());
        
        // Set customer details from request
        order.setCustomerName(orderDto.getCustomerName());
        order.setCustomerEmail(orderDto.getCustomerEmail());
        order.setCustomerPhone(orderDto.getCustomerPhone());
        
        Order savedOrder = orderRepository.save(order);
        log.info("Order created successfully with id: {}", savedOrder.getId());

        // Record coupon usage locally via JDBC with idempotency
        if (orderDto.getAppliedCouponCode() != null) {
            try {
                String code = orderDto.getAppliedCouponCode();
                Long userId = orderDto.getUserId();
                Long orderId = savedOrder.getId();

                // Resolve coupon id by code
                Long couponId = jdbcTemplate.queryForObject("SELECT id FROM coupons WHERE code = ? AND is_active = TRUE", Long.class, code);
                if (couponId != null) {
                    // Insert usage row if not exists for this order (idempotent due to unique index)
                    jdbcTemplate.update(
                            "INSERT IGNORE INTO coupon_usage (coupon_id, user_id, order_id) VALUES (?, ?, ?)",
                            couponId, userId, orderId
                    );

                    // Increment usage_count with optimistic locking
                    int updated = jdbcTemplate.update(
                            "UPDATE coupons SET usage_count = usage_count + 1, version = version + 1 WHERE id = ?",
                            couponId
                    );
                    if (updated == 0) {
                        log.warn("No coupon row updated for id {} while incrementing usage_count", couponId);
                    }
                }
            } catch (Exception e) {
                log.error("Could not record coupon usage for code {}: {}", orderDto.getAppliedCouponCode(), e.getMessage());
            }
        }

        // Update product stock
        for (OrderItemDto itemDto : orderDto.getOrderItems()) {
            log.info("Updating product stock for product id: {}", itemDto.getProductId());
            jdbcTemplate.update(
                    "UPDATE product SET quantity = quantity - ? WHERE id = ?",
                    itemDto.getQuantity(),
                    itemDto.getProductId()
            );
        }

        return toDto(savedOrder);
    }

    public OrderDto createOrderFromCart(Long userId, String shippingAddress) {
        log.info("Creating order from cart for user: {}", userId);
        // Fetch cart id
        Long cartId = jdbcTemplate.queryForObject("SELECT id FROM carts WHERE user_id = ?", Long.class, userId);
        if (cartId == null) {
            throw new RuntimeException("Cart not found for user: " + userId);
        }

        // Fetch coupon and discount from cart
        Map<String, Object> cartRow = jdbcTemplate.queryForMap("SELECT applied_coupon_code, discount_amount FROM carts WHERE id = ?", cartId);
        String appliedCouponCode = (String) cartRow.get("applied_coupon_code");
        java.math.BigDecimal discountAmount = (java.math.BigDecimal) cartRow.get("discount_amount");

        // Fetch cart items with product metadata
        List<Map<String, Object>> items = jdbcTemplate.queryForList(
                "SELECT ci.product_id, ci.quantity, ci.price, p.name AS product_name, p.seller_id AS seller_id FROM cart_items ci JOIN product p ON p.id = ci.product_id WHERE ci.cart_id = ?",
                cartId
        );
        if (items.isEmpty()) {
            throw new RuntimeException("Cart is empty for user: " + userId);
        }

        // Build Order entity
        Order order = new Order();
        order.setUserId(userId);
        order.setShippingAddress(shippingAddress);
        order.setOrderDate(LocalDateTime.now());
        order.setStatus(Order.OrderStatus.PENDING);
        order.setAppliedCouponCode(appliedCouponCode);
        order.setDiscountAmount(discountAmount);

        // Populate customer details for email notifications
        try {
            String email = fetchUserEmail(userId);
            order.setCustomerEmail(email);
            String customerName = jdbcTemplate.queryForObject("SELECT name FROM user WHERE id = ?", String.class, userId);
            order.setCustomerName(customerName);
        } catch (Exception ex) {
            log.warn("Could not populate customer details for user {}: {}", userId, ex.getMessage());
        }

        // Build order items and compute totals
        java.util.List<OrderItem> orderItems = new java.util.ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        for (Map<String, Object> row : items) {
            Long productId = ((Number) row.get("product_id")).longValue();
            Integer quantity = ((Number) row.get("quantity")).intValue();
            BigDecimal price = (BigDecimal) row.get("price");
            String productName = (String) row.get("product_name");
            Long sellerId = row.get("seller_id") != null ? ((Number) row.get("seller_id")).longValue() : null;

            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setProductId(productId);
            oi.setQuantity(quantity);
            oi.setPrice(price);
            oi.setProductName(productName);
            oi.setSellerId(sellerId);
            orderItems.add(oi);

            subtotal = subtotal.add(price.multiply(BigDecimal.valueOf(quantity)));
        }
        order.setOrderItems(orderItems);

        BigDecimal finalTotal = subtotal;
        if (discountAmount != null && discountAmount.compareTo(BigDecimal.ZERO) > 0) {
            finalTotal = subtotal.subtract(discountAmount);
        }
        order.setTotalPrice(finalTotal);

        // Persist order
        Order savedOrder = orderRepository.save(order);
        log.info("Order from cart created successfully with id: {}", savedOrder.getId());

        // Record coupon usage if applicable
        if (appliedCouponCode != null && !appliedCouponCode.isBlank()) {
            try {
                Long couponId = jdbcTemplate.queryForObject("SELECT id FROM coupons WHERE code = ? AND is_active = TRUE", Long.class, appliedCouponCode);
                if (couponId != null) {
                    jdbcTemplate.update("INSERT IGNORE INTO coupon_usage (coupon_id, user_id, order_id) VALUES (?, ?, ?)", couponId, userId, savedOrder.getId());
                    jdbcTemplate.update("UPDATE coupons SET usage_count = usage_count + 1, version = version + 1 WHERE id = ?", couponId);
                }
            } catch (Exception e) {
                log.warn("Could not record coupon usage for code {}: {}", appliedCouponCode, e.getMessage());
            }
        }

        // Update product stock
        for (OrderItem oi : orderItems) {
            jdbcTemplate.update("UPDATE product SET quantity = quantity - ? WHERE id = ?", oi.getQuantity(), oi.getProductId());
        }

        return toDto(savedOrder);
    }

    private OrderDto toDto(Order order) {
        OrderDto dto = new OrderDto();
        dto.setId(order.getId());
        dto.setUserId(order.getUserId());
        dto.setTotalPrice(order.getTotalPrice());
        dto.setStatus(order.getStatus().toString());
        dto.setShippingAddress(order.getShippingAddress());
        dto.setOrderDate(order.getOrderDate());
        dto.setOrderItems(order.getOrderItems().stream().map(this::toDto).collect(Collectors.toList()));
        dto.setAppliedCouponCode(order.getAppliedCouponCode());
        dto.setDiscountAmount(order.getDiscountAmount());
        dto.setCustomerName(order.getCustomerName());
        dto.setCustomerEmail(order.getCustomerEmail());
        dto.setCustomerPhone(order.getCustomerPhone());
        return dto;
    }

    private OrderItemDto toDto(OrderItem orderItem) {
        OrderItemDto dto = new OrderItemDto();
        dto.setId(orderItem.getId());
        dto.setProductId(orderItem.getProductId());
        dto.setSellerId(orderItem.getSellerId());
        dto.setProductName(orderItem.getProductName());
        dto.setQuantity(orderItem.getQuantity());
        dto.setPrice(orderItem.getPrice());
        try {
            ProductDto product = fetchProductById(orderItem.getProductId());
            dto.setProductImage(product != null ? product.getImageUrl() : null);
        } catch (Exception ignore) {}
        return dto;
    }

    private Order toEntity(OrderDto dto) {
        Order order = new Order();
        order.setUserId(dto.getUserId());
        order.setTotalPrice(dto.getTotalPrice());
        order.setShippingAddress(dto.getShippingAddress());
        order.setCustomerName(dto.getCustomerName());
        order.setCustomerEmail(dto.getCustomerEmail());
        order.setCustomerPhone(dto.getCustomerPhone());
        order.setOrderItems(dto.getOrderItems().stream().map(orderItemDto -> toEntity(orderItemDto, order)).collect(Collectors.toList()));
        return order;
    }

    private OrderItem toEntity(OrderItemDto dto, Order order) {
        OrderItem orderItem = new OrderItem();
        orderItem.setProductId(dto.getProductId());
        orderItem.setQuantity(dto.getQuantity());
        // Fetch product details including seller info
        ProductDto product = fetchProductById(dto.getProductId());
        orderItem.setPrice(product.getPrice());
        orderItem.setSellerId(product.getSellerId());
        orderItem.setProductName(product.getName());
        orderItem.setOrder(order);
        return orderItem;
    }

    public void updateOrderStatus(Long id, String status) {
        log.info("Updating status of order id: {} to: {}", id, status);
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> {
                    log.error("Order not found with id: {}", id);
                    return new ResourceNotFoundException("Order not found with id: " + id);
                });
        try {
            order.setStatus(Order.OrderStatus.valueOf(status));
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid order status: " + status);
        }
        orderRepository.save(order);
        log.info("Order status updated successfully for order id: {}", id);
    }

    public boolean hasPurchased(Long userId, Long productId) {
        log.info("Checking if user {} has purchased product {}", userId, productId);
        return orderRepository.existsByUserIdAndOrderItemsProductIdAndStatus(userId, productId, Order.OrderStatus.DELIVERED);
    }

    public String exportOrdersToCsv() {
        log.info("Exporting all orders to CSV");
        List<Order> orders = orderRepository.findAll();
        return convertOrdersToCsv(orders);
    }

    private String convertOrdersToCsv(List<Order> orders) {
        StringWriter stringWriter = new StringWriter();
        PrintWriter printWriter = new PrintWriter(stringWriter);

        // Write header
        printWriter.println("ID,UserID,TotalPrice,Status,ShippingAddress,OrderDate");

        // Write data
        for (Order order : orders) {
            printWriter.printf("%d,%d,%s,%s,%s,%s%n",
                    order.getId(),
                    order.getUserId(),
                    order.getTotalPrice().toString(),
                    order.getStatus(),
                    order.getShippingAddress(),
                    order.getOrderDate().toString());
        }
        return stringWriter.toString();
    }

    // Order tracking and status management
    @Transactional
    public OrderDto updateOrderStatus(Long orderId, OrderStatusUpdateRequest request) {
        log.info("Updating status of order {} to {}", orderId, request.getStatus());
        
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        Order.OrderStatus oldStatus = order.getStatus();
        order.setStatus(request.getStatus());
        
        // Update timestamps based on status
        LocalDateTime now = LocalDateTime.now();
        switch (request.getStatus()) {
            case CONFIRMED:
                order.setConfirmedDate(now);
                break;
            case SHIPPED:
                order.setShippedDate(now);
                if (request.getTrackingNumber() != null && !request.getTrackingNumber().isBlank()) {
                    order.setTrackingNumber(request.getTrackingNumber());
                } else if (order.getTrackingNumber() == null || order.getTrackingNumber().isBlank()) {
                    // Auto-generate tracking number if none supplied
                    String generated = generateTrackingNumber(order.getId());
                    order.setTrackingNumber(generated);
                }
                break;
            case DELIVERED:
                order.setDeliveredDate(now);
                break;
            case PENDING:
                break;
            case CANCELLED:
                break;
            case REFUNDED:
                break;
        }
        
        if (request.getNotes() != null) {
            order.setNotes(request.getNotes());
        }
        
        // If you add updatedAt in entity, set it here
        Order savedOrder = orderRepository.save(order);
        
        log.info("Order status updated from {} to {} for order {}", oldStatus, request.getStatus(), orderId);
        try {
            // Apply analytics deltas when relevant
            if (request.getStatus() == Order.OrderStatus.DELIVERED) {
                java.time.LocalDate d = savedOrder.getDeliveredDate() != null ? savedOrder.getDeliveredDate().toLocalDate() : java.time.LocalDate.now();
                for (OrderItem item : savedOrder.getOrderItems()) {
                    Long categoryId = null;
                    try {
                        categoryId = jdbcTemplate.queryForObject("SELECT category_id FROM product WHERE id = ?", Long.class, item.getProductId());
                    } catch (Exception ignore) {}
                    aggregationService.applyOrderDeliveredDelta(
                            item.getSellerId(),
                            item.getProductId(),
                            categoryId,
                            d,
                            item.getQuantity(),
                            item.getPrice().multiply(java.math.BigDecimal.valueOf(item.getQuantity())),
                            savedOrder.getDiscountAmount(),
                            "order-" + savedOrder.getId() + "-delivered-item-" + item.getId()
                    );
                }
            }
            if (request.getStatus() == Order.OrderStatus.REFUNDED) {
                java.time.LocalDate d = java.time.LocalDate.now();
                for (OrderItem item : savedOrder.getOrderItems()) {
                    Long categoryId = null;
                    try {
                        categoryId = jdbcTemplate.queryForObject("SELECT category_id FROM product WHERE id = ?", Long.class, item.getProductId());
                    } catch (Exception ignore) {}
                    aggregationService.applyOrderRefundedDelta(
                            item.getSellerId(),
                            item.getProductId(),
                            categoryId,
                            d,
                            item.getQuantity(),
                            item.getPrice().multiply(java.math.BigDecimal.valueOf(item.getQuantity())),
                            "order-" + savedOrder.getId() + "-refunded-item-" + item.getId()
                    );
                }
            }
            if (request.getStatus() == Order.OrderStatus.SHIPPED || request.getStatus() == Order.OrderStatus.DELIVERED) {
                String email = savedOrder.getCustomerEmail();
                if (email == null || email.isBlank()) {
                    email = fetchUserEmail(savedOrder.getUserId());
                }
                if (email != null) {
                    String customerName = savedOrder.getCustomerName() != null ? savedOrder.getCustomerName() : "Customer";
                    String trackingNumber = (request.getStatus() == Order.OrderStatus.SHIPPED && savedOrder.getTrackingNumber() != null) 
                            ? savedOrder.getTrackingNumber() : null;
                    emailService.sendOrderStatusEmail(email, customerName, savedOrder.getId(), 
                            request.getStatus().name(), trackingNumber);
                }
            }
        } catch (Exception ex) {
            log.warn("Failed to send order status email for order {}: {}", orderId, ex.getMessage());
        }
        return toDto(savedOrder);
    }

    public OrderTrackingDto getOrderTracking(Long orderId) {
        log.info("Fetching order tracking for order: {}", orderId);
        
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        OrderTrackingDto tracking = new OrderTrackingDto();
        tracking.setOrderId(order.getId());
        tracking.setStatus(order.getStatus().toString());
        tracking.setTrackingNumber(order.getTrackingNumber());
        tracking.setOrderDate(order.getOrderDate());
        tracking.setConfirmedDate(order.getConfirmedDate());
        tracking.setShippedDate(order.getShippedDate());
        tracking.setDeliveredDate(order.getDeliveredDate());
        tracking.setShippingAddress(order.getShippingAddress());
        tracking.setNotes(order.getNotes());
        tracking.setOrderItems(order.getOrderItems().stream().map(this::toDto).collect(Collectors.toList()));

        return tracking;
    }

    private String generateTrackingNumber(Long orderId) {
        String prefix = "TRK";
        String ts = String.valueOf(System.currentTimeMillis());
        String shortOrder = String.format("%06d", orderId != null ? orderId % 1000000 : 0);
        return prefix + "-" + shortOrder + "-" + ts.substring(ts.length() - 6);
    }

    public List<OrderDto> getOrdersByUser(Long userId) {
        log.info("Fetching orders for user: {}", userId);
        List<Order> orders = orderRepository.findByUserIdOrderByOrderDateDesc(userId);
        return orders.stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<OrderDto> getOrdersBySeller(Long sellerId) {
        log.info("Fetching orders for seller: {}", sellerId);
        // Now using stored seller information in order items
        List<Order> orders = orderRepository.findOrdersBySellerId(sellerId);
        return orders.stream().map(this::toDto).collect(Collectors.toList());
    }

    public OrderStatsDto getOrderStats() {
        log.info("Fetching order statistics");
        
        List<Order> allOrders = orderRepository.findAll();
        
        OrderStatsDto stats = new OrderStatsDto();
        stats.setTotalOrders((long) allOrders.size());
        
        BigDecimal totalRevenue = allOrders.stream()
                .map(Order::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        stats.setTotalRevenue(totalRevenue);
        
        Map<String, Long> ordersByStatus = allOrders.stream()
                .collect(Collectors.groupingBy(
                    order -> order.getStatus().toString(),
                    Collectors.counting()
                ));
        stats.setOrdersByStatus(ordersByStatus);
        
        stats.setPendingOrders(ordersByStatus.getOrDefault("PENDING", 0L));
        stats.setShippedOrders(ordersByStatus.getOrDefault("SHIPPED", 0L));
        stats.setDeliveredOrders(ordersByStatus.getOrDefault("DELIVERED", 0L));
        
        return stats;
    }

    public OrderStatsDto getOrderStatsForSeller(Long sellerId) {
        log.info("Fetching order statistics for seller: {}", sellerId);
        // Similar to getOrderStats but filtered for specific seller
        // This would need to be implemented based on your seller order tracking logic
        return getOrderStats();
    }

    @Transactional
    public void cancelOrder(Long orderId, Long userId) {
        log.info("Cancelling order {} for user {}", orderId, userId);
        
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        if (!order.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized: Order does not belong to user");
        }

        if (order.getStatus() != Order.OrderStatus.PENDING) {
            throw new RuntimeException("Cannot cancel order with status: " + order.getStatus());
        }

        order.setStatus(Order.OrderStatus.CANCELLED);
        orderRepository.save(order);

        // Restore product stock
        for (OrderItem item : order.getOrderItems()) {
            jdbcTemplate.update(
                    "UPDATE product SET quantity = quantity + ? WHERE id = ?",
                    item.getQuantity(),
                    item.getProductId()
            );
        }

        log.info("Order cancelled successfully");
    }

    private String fetchUserEmail(Long userId) {
        if (userId == null) return null;
        try {
            String sql = "SELECT email FROM user WHERE id = ?";
            return jdbcTemplate.queryForObject(sql, String.class, userId);
        } catch (Exception ex) {
            log.warn("Failed to fetch user email for userId {}: {}", userId, ex.getMessage());
            return null;
        }
    }
    
    public byte[] exportOrdersToPdf() {
        log.info("Exporting all orders to PDF");

        List<Order> orders = orderRepository.findAll();

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 36, 36, 54, 36);
            PdfWriter writer = PdfWriter.getInstance(document, baos);

            // ✅ Add footer
            writer.setPageEvent(new PdfPageEventHelper() {
                @Override
                public void onEndPage(PdfWriter writer, Document document) {
                    PdfPTable footer = new PdfPTable(1);
                    footer.setTotalWidth(523);
                    footer.getDefaultCell().setBorder(Rectangle.NO_BORDER);
                    footer.getDefaultCell().setHorizontalAlignment(Element.ALIGN_RIGHT);
                    footer.addCell(new Phrase(
                            String.format("Page %d", writer.getPageNumber()),
                            FontFactory.getFont(FontFactory.HELVETICA, 8, Color.GRAY)
                    ));
                    footer.writeSelectedRows(0, -1, 36, 30, writer.getDirectContent());
                }
            });

            document.open();

            // ✅ Title
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, Color.BLACK);
            Paragraph title = new Paragraph("Order Report", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);

            // ✅ Date subtitle
            Font dateFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.DARK_GRAY);
            Paragraph date = new Paragraph(
                    "Generated on: " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm:ss")),
                    dateFont
            );
            date.setAlignment(Element.ALIGN_CENTER);
            document.add(date);
            document.add(Chunk.NEWLINE);

            // ✅ Summary section
            Font summaryFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12);
            BigDecimal totalRevenue = orders.stream()
                    .map(Order::getTotalPrice)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            Paragraph summary = new Paragraph(
                    String.format("Total Orders: %d   |   Total Revenue: ₹%.2f", orders.size(), totalRevenue),
                    summaryFont
            );
            summary.setAlignment(Element.ALIGN_CENTER);
            document.add(summary);
            document.add(Chunk.NEWLINE);

            // ✅ Table setup
            PdfPTable table = new PdfPTable(6);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{1f, 1.5f, 2.5f, 2f, 2f, 2.5f});

            // Header styling
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, Color.WHITE);
            Color headerColor = new Color(63, 81, 181);

            String[] headers = {"ID", "User ID", "Total (₹)", "Status", "Order Date", "Shipping Address"};
            for (String col : headers) {
                PdfPCell headerCell = new PdfPCell(new Phrase(col, headerFont));
                headerCell.setBackgroundColor(headerColor);
                headerCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                headerCell.setPadding(6);
                table.addCell(headerCell);
            }

            // ✅ Data rows
            Font cellFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.BLACK);
            Color alternateRow = new Color(245, 245, 245);
            boolean alternate = false;
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd MMM yyyy");

            for (Order order : orders) {
                Color bg = alternate ? alternateRow : Color.WHITE;
                alternate = !alternate;

                addCell(table, String.valueOf(order.getId()), cellFont, bg);
                addCell(table, String.valueOf(order.getUserId()), cellFont, bg);
                addCell(table, order.getTotalPrice() != null ? order.getTotalPrice().toString() : "-", cellFont, bg);
                addCell(table, order.getStatus() != null ? order.getStatus().name() : "-", cellFont, bg);
                addCell(table, order.getOrderDate() != null ? order.getOrderDate().format(formatter) : "-", cellFont, bg);
                addCell(table, order.getShippingAddress() != null ? order.getShippingAddress() : "-", cellFont, bg);
            }

            document.add(table);
            document.close();

            log.info("PDF export successful, {} orders written", orders.size());
            return baos.toByteArray();

        } catch (Exception e) {
            log.error("Error generating PDF export for orders", e);
            throw new RuntimeException("Failed to generate PDF: " + e.getMessage(), e);
        }
    }

    private void addCell(PdfPTable table, String value, Font font, Color bg) {
        PdfPCell cell = new PdfPCell(new Phrase(value, font));
        cell.setBackgroundColor(bg);
        cell.setPadding(5);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        table.addCell(cell);
    }
}
