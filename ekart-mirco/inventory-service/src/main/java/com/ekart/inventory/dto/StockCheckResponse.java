package com.ekart.inventory.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class StockCheckResponse {
    private Long productId;
    private String productName;
    private boolean available;
    private Integer availableQuantity;
    private BigDecimal unitPrice;
}
