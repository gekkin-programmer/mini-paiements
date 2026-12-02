package com.example.payments.user.dto;

import com.example.payments.money.Amounts;
import com.example.payments.user.UserAccount;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record UserResponse(
        UUID id,
        String name,
        BigDecimal balance,
        String currency,
        Instant createdAt) {

    public static UserResponse from(UserAccount user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                Amounts.toMajor(user.getBalanceMinor()),
                user.getCurrency(),
                user.getCreatedAt());
    }
}
