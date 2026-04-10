package com.ecommerce.paymentservice.dto;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;

@Data
public class PaymentVerificationRequestDto {

    @NotBlank(message = "Razorpay Order ID cannot be blank")
    private String razorpayOrderId;

    @NotBlank(message = "Razorpay Payment ID cannot be blank")
    private String razorpayPaymentId;

    @NotBlank(message = "Razorpay Signature cannot be blank")
    private String razorpaySignature;
}
