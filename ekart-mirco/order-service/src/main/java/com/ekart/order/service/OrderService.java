package com.ekart.order.service;

import com.ekart.order.client.InventoryClient;
import com.ekart.order.client.PaymentClient;
import com.ekart.order.dto.*;
import com.ekart.order.entity.Order;
import com.ekart.order.entity.OrderItem;
import com.ekart.order.entity.OrderStatus;
import com.ekart.order.event.OrderPlacedEvent;
import com.ekart.order.producer.OrderEventProducer;
import com.ekart.order.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final InventoryClient inventoryClient;
    private final PaymentClient paymentClient;
    private final OrderEventProducer orderEventProducer;

    @Transactional
    public OrderResponse placeOrder(OrderRequest request) {
        log.info("Placing order for userId={}", request.getUserId());

        // Step 1: Check stock and get prices for all items
        List<OrderItem> orderItems = new ArrayList<>();
        BigDecimal totalAmount = BigDecimal.ZERO;

        for (OrderItemRequest itemRequest : request.getItems()) {
            StockCheckResponse stock = inventoryClient.checkStock(
                    itemRequest.getProductId(), itemRequest.getQuantity());

            if (!stock.isAvailable()) {
                throw new RuntimeException(
                        "Insufficient stock for product: " + stock.getProductName() +
                        " (requested: " + itemRequest.getQuantity() +
                        ", available: " + stock.getAvailableQuantity() + ")"
                );
            }

            BigDecimal itemTotal = stock.getUnitPrice()
                    .multiply(BigDecimal.valueOf(itemRequest.getQuantity()));
            totalAmount = totalAmount.add(itemTotal);

            OrderItem item = OrderItem.builder()
                    .productId(itemRequest.getProductId())
                    .quantity(itemRequest.getQuantity())
                    .unitPrice(stock.getUnitPrice())
                    .totalPrice(itemTotal)
                    .build();
            orderItems.add(item);
        }

        // Step 2: Create order in PENDING state
        String orderNumber = "ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        Order order = Order.builder()
                .orderNumber(orderNumber)
                .userId(request.getUserId())
                .status(OrderStatus.PENDING)
                .totalAmount(totalAmount)
                .build();

        for (OrderItem item : orderItems) {
            item.setOrder(order);
        }
        order.setItems(orderItems);
        order = orderRepository.save(order);

        // Step 3: Deduct stock via OpenFeign
        for (OrderItemRequest itemRequest : request.getItems()) {
            boolean deducted = Boolean.TRUE.equals(
                    inventoryClient.deductStock(itemRequest.getProductId(), itemRequest.getQuantity()));
            if (!deducted) {
                order.setStatus(OrderStatus.CANCELLED);
                orderRepository.save(order);
                throw new RuntimeException("Stock deduction failed for product: " + itemRequest.getProductId());
            }
        }

        // Step 4: Process payment via OpenFeign
        PaymentRequest paymentRequest = new PaymentRequest(
                order.getId(), request.getUserId(), totalAmount, "CREDIT_CARD");
        PaymentResponse paymentResponse = paymentClient.processPayment(paymentRequest);

        if ("SUCCESS".equals(paymentResponse.getStatus())) {
            order.setStatus(OrderStatus.CONFIRMED);
        } else {
            order.setStatus(OrderStatus.PAYMENT_FAILED);
        }
        order = orderRepository.save(order);

        // Step 5: Publish Kafka event
        List<OrderPlacedEvent.OrderItemEvent> itemEvents = order.getItems().stream()
                .map(i -> new OrderPlacedEvent.OrderItemEvent(
                        i.getProductId(), i.getQuantity(), i.getUnitPrice()))
                .collect(Collectors.toList());

        OrderPlacedEvent event = OrderPlacedEvent.builder()
                .orderId(order.getId())
                .orderNumber(order.getOrderNumber())
                .userId(order.getUserId())
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus().name())
                .items(itemEvents)
                .placedAt(LocalDateTime.now())
                .build();
        orderEventProducer.publishOrderPlaced(event);

        log.info("Order {} placed successfully with status {}", orderNumber, order.getStatus());
        return toResponse(order);
    }

    public OrderResponse getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
        return toResponse(order);
    }

    public List<OrderResponse> getOrdersByUserId(Long userId) {
        return orderRepository.findByUserId(userId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private OrderResponse toResponse(Order order) {
        OrderResponse response = new OrderResponse();
        response.setId(order.getId());
        response.setOrderNumber(order.getOrderNumber());
        response.setUserId(order.getUserId());
        response.setStatus(order.getStatus().name());
        response.setTotalAmount(order.getTotalAmount());
        response.setCreatedAt(order.getCreatedAt());
        response.setUpdatedAt(order.getUpdatedAt());

        List<OrderItemResponse> itemResponses = order.getItems().stream().map(item -> {
            OrderItemResponse ir = new OrderItemResponse();
            ir.setId(item.getId());
            ir.setProductId(item.getProductId());
            ir.setQuantity(item.getQuantity());
            ir.setUnitPrice(item.getUnitPrice());
            ir.setTotalPrice(item.getTotalPrice());
            return ir;
        }).collect(Collectors.toList());

        response.setItems(itemResponses);
        return response;
    }
}
