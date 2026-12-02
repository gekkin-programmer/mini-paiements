package com.example.payments.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CreateUserRequest(
        @NotBlank(message = "Le nom est obligatoire.")
        @Size(max = 120, message = "Le nom ne peut pas depasser 120 caracteres.")
        String name,

        @NotNull(message = "Le solde initial est obligatoire.")
        BigDecimal initialBalance,

        @Size(max = 3, message = "Le code devise ne peut pas depasser 3 caracteres.")
        String currency) {
}
