package com.ekart.order.client;

import com.ekart.order.dto.StockCheckResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "inventory-service", url = "${inventory.service.url}")
public interface InventoryClient {

    @GetMapping("/api/inventory/check")
    StockCheckResponse checkStock(@RequestParam Long productId, @RequestParam int quantity);

    @PostMapping("/api/inventory/deduct")
    Boolean deductStock(@RequestParam Long productId, @RequestParam int quantity);
}
