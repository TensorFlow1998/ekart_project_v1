package com.ekart.inventory.controller;

import com.ekart.inventory.dto.ProductRequest;
import com.ekart.inventory.dto.ProductResponse;
import com.ekart.inventory.dto.StockCheckResponse;
import com.ekart.inventory.service.InventoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping("/products")
    public ResponseEntity<List<ProductResponse>> getAllProducts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search) {
        if (search != null && !search.isBlank()) {
            return ResponseEntity.ok(inventoryService.searchProducts(search));
        }
        if (category != null && !category.isBlank()) {
            return ResponseEntity.ok(inventoryService.getProductsByCategory(category));
        }
        return ResponseEntity.ok(inventoryService.getAllProducts());
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<ProductResponse> getProductById(@PathVariable Long id) {
        return ResponseEntity.ok(inventoryService.getProductById(id));
    }

    @PostMapping("/products")
    public ResponseEntity<ProductResponse> createProduct(@Valid @RequestBody ProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(inventoryService.createProduct(request));
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<ProductResponse> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductRequest request) {
        return ResponseEntity.ok(inventoryService.updateProduct(id, request));
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        inventoryService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    // Stock check endpoint — called by order-service via OpenFeign
    @GetMapping("/check")
    public ResponseEntity<StockCheckResponse> checkStock(
            @RequestParam Long productId,
            @RequestParam int quantity) {
        return ResponseEntity.ok(inventoryService.checkStock(productId, quantity));
    }

    // Stock deduction endpoint — called by order-service
    @PostMapping("/deduct")
    public ResponseEntity<Boolean> deductStock(
            @RequestParam Long productId,
            @RequestParam int quantity) {
        boolean success = inventoryService.deductStock(productId, quantity);
        return success ? ResponseEntity.ok(true) : ResponseEntity.status(HttpStatus.CONFLICT).body(false);
    }
}
