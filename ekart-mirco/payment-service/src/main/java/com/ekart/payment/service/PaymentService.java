package com.ekart.payment.service;

import com.ekart.payment.dto.PaymentRequest;
import com.ekart.payment.dto.PaymentResponse;
import com.ekart.payment.entity.Payment;
import com.ekart.payment.entity.PaymentStatus;
import com.ekart.payment.event.PaymentProcessedEvent;
import com.ekart.payment.producer.PaymentEventProducer;
import com.ekart.payment.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final PaymentEventProducer paymentEventProducer;

    /**
     * Mock payment processing — in production this would integrate with Stripe/Razorpay/etc.
     * Simulates 95% success rate.
     */
    public PaymentResponse processPayment(PaymentRequest request) {
        log.info("Processing payment for orderId={}, amount={}", request.getOrderId(), request.getAmount());

        // Simulate payment gateway — 95% success
        boolean paymentSuccess = Math.random() > 0.05;
        PaymentStatus status = paymentSuccess ? PaymentStatus.SUCCESS : PaymentStatus.FAILED;
        String transactionId = paymentSuccess ? "TXN-" + UUID.randomUUID().toString().toUpperCase() : null;

        Payment payment = Payment.builder()
                .orderId(request.getOrderId())
                .userId(request.getUserId())
                .amount(request.getAmount())
                .status(status)
                .paymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "CREDIT_CARD")
                .transactionId(transactionId)
                .build();

        payment = paymentRepository.save(payment);
        log.info("Payment {} for order {} with transactionId={}", status, request.getOrderId(), transactionId);

        // Publish Kafka event
        PaymentProcessedEvent event = PaymentProcessedEvent.builder()
                .paymentId(payment.getId())
                .orderId(payment.getOrderId())
                .userId(payment.getUserId())
                .amount(payment.getAmount())
                .status(payment.getStatus().name())
                .transactionId(payment.getTransactionId())
                .processedAt(LocalDateTime.now())
                .build();
        paymentEventProducer.publishPaymentProcessed(event);

        return new PaymentResponse(
                payment.getId(),
                payment.getOrderId(),
                payment.getStatus().name(),
                payment.getAmount(),
                payment.getTransactionId()
        );
    }

    public PaymentResponse getPaymentByOrderId(Long orderId) {
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Payment not found for orderId: " + orderId));
        return new PaymentResponse(
                payment.getId(),
                payment.getOrderId(),
                payment.getStatus().name(),
                payment.getAmount(),
                payment.getTransactionId()
        );
    }
}
