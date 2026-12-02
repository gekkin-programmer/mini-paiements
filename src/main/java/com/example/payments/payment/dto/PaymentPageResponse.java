package com.example.payments.payment.dto;

import com.example.payments.payment.Payment;
import org.springframework.data.domain.Page;

import java.util.List;

public record PaymentPageResponse(
        List<PaymentResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean hasNext) {

    public static PaymentPageResponse from(Page<Payment> page) {
        return new PaymentPageResponse(
                page.getContent().stream().map(PaymentResponse::from).toList(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.hasNext());
    }
}
