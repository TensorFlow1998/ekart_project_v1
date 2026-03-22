package com.ekart.payment.producer;

import com.ekart.payment.event.PaymentProcessedEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class PaymentEventProducer {

    private static final String TOPIC = "payment-events";

    private final KafkaTemplate<String, Object> kafkaTemplate;

    public void publishPaymentProcessed(PaymentProcessedEvent event) {
        log.info("Publishing PaymentProcessedEvent to '{}': orderId={}, status={}",
                TOPIC, event.getOrderId(), event.getStatus());
        kafkaTemplate.send(TOPIC, String.valueOf(event.getOrderId()), event);
    }
}
