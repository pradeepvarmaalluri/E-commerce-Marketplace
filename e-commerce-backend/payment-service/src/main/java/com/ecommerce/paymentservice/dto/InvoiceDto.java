package com.ecommerce.paymentservice.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class InvoiceDto {
    private String invoiceNumber;
    private LocalDateTime invoiceDate;
    private String customerName;
    private String customerEmail;
    private String customerAddress;
    private String orderNumber;
    private BigDecimal subtotal;
    private BigDecimal taxAmount;
    private BigDecimal totalAmount;
    private String paymentMethod;
    private String transactionId;
    private List<InvoiceItemDto> items;
    private String companyName;
    private String companyAddress;
    private String companyPhone;
    private String companyEmail;
}
