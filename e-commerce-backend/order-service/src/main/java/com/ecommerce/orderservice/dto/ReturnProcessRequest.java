package com.ecommerce.orderservice.dto;

import com.ecommerce.orderservice.entity.ReturnRequest;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReturnProcessRequest {
    @NotNull
    private ReturnRequest.ItemCondition condition;
}


