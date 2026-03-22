package com.ekart.notification.consumer;

import com.ekart.notification.dto.PaymentProcessedEvent;
import com.ekart.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class PaymentEventConsumer {

    private final NotificationService notificationService;

    @KafkaListener(
            topics = "payment-events",
            groupId = "notification-group",
            containerFactory = "paymentKafkaListenerContainerFactory"
    )
    public void consumePaymentProcessedEvent(PaymentProcessedEvent event) {
        log.info("Received PaymentProcessedEvent from Kafka: orderId={}, status={}",
                event.getOrderId(), event.getStatus());
        notificationService.sendPaymentNotification(event);
    }
}
