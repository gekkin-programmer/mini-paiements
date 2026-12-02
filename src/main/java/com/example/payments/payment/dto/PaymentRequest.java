package com.example.payments.payment.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.UUID;

public record PaymentRequest(
        @NotNull(message = "L'identifiant utilisateur est obligatoire.")
        UUID userId,

        @NotNull(message = "Le montant est obligatoire.")
        BigDecimal amount,

        @Size(max = 255, message = "La description ne peut pas depasser 255 caracteres.")
        String description) {
}
