package com.ekart.notification.consumer;

import com.ekart.notification.dto.OrderPlacedEvent;
import com.ekart.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class OrderEventConsumer {

    private final NotificationService notificationService;

    @KafkaListener(
            topics = "order-events",
            groupId = "notification-group",
            containerFactory = "orderKafkaListenerContainerFactory"
    )
    public void consumeOrderPlacedEvent(OrderPlacedEvent event) {
        log.info("Received OrderPlacedEvent from Kafka: orderId={}", event.getOrderId());
        notificationService.sendOrderConfirmation(event);
    }
}
