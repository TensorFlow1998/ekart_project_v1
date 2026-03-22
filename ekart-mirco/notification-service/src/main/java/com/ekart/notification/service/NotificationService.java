package com.ekart.notification.service;

import com.ekart.notification.dto.OrderPlacedEvent;
import com.ekart.notification.dto.PaymentProcessedEvent;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class NotificationService {

    public void sendOrderConfirmation(OrderPlacedEvent event) {
        // In production: send email/SMS via SMTP / Twilio / Firebase
        log.info("==========================================================");
        log.info("[ORDER NOTIFICATION] 📦 New Order Placed!");
        log.info("  Order Number : {}", event.getOrderNumber());
        log.info("  Order ID     : {}", event.getOrderId());
        log.info("  User ID      : {}", event.getUserId());
        log.info("  Status       : {}", event.getStatus());
        log.info("  Total Amount : ₹{}", event.getTotalAmount());
        log.info("  Items        : {} item(s)", event.getItems() != null ? event.getItems().size() : 0);
        if (event.getItems() != null) {
            event.getItems().forEach(item ->
                    log.info("    → Product ID: {}, Qty: {}, Price: ₹{}",
                            item.getProductId(), item.getQuantity(), item.getUnitPrice())
            );
        }
        log.info("  Placed At    : {}", event.getPlacedAt());
        log.info("==========================================================");
    }

    public void sendPaymentNotification(PaymentProcessedEvent event) {
        log.info("==========================================================");
        if ("SUCCESS".equals(event.getStatus())) {
            log.info("[PAYMENT NOTIFICATION] ✅ Payment Successful!");
        } else {
            log.warn("[PAYMENT NOTIFICATION] ❌ Payment Failed!");
        }
        log.info("  Payment ID     : {}", event.getPaymentId());
        log.info("  Order ID       : {}", event.getOrderId());
        log.info("  User ID        : {}", event.getUserId());
        log.info("  Amount         : ₹{}", event.getAmount());
        log.info("  Status         : {}", event.getStatus());
        log.info("  Transaction ID : {}", event.getTransactionId());
        log.info("  Processed At   : {}", event.getProcessedAt());
        log.info("==========================================================");
    }
}
