package com.example.payments.payment.dto;

import com.example.payments.money.Amounts;
import com.example.payments.payment.Payment;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record PaymentResponse(
        UUID id,
        String reference,
        UUID userId,
        BigDecimal amount,
        String currency,
        String status,
        String description,
        String failureCode,
        String failureMessage,
        Instant createdAt,
        Instant updatedAt) {

    public static PaymentResponse from(Payment payment) {
        return new PaymentResponse(
                payment.getId(),
                payment.getReference(),
                payment.getUserId(),
                Amounts.toMajor(payment.getAmountMinor()),
                payment.getCurrency(),
                payment.getStatus().name(),
                payment.getDescription(),
                payment.getFailureCode(),
                payment.getFailureMessage(),
                payment.getCreatedAt(),
                payment.getUpdatedAt());
    }
}
