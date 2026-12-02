package com.example.payments.user.dto;

import com.example.payments.money.Amounts;
import com.example.payments.user.UserAccount;

import java.math.BigDecimal;
import java.util.UUID;

public record BalanceResponse(
        UUID userId,
        BigDecimal balance,
        String currency) {

    public static BalanceResponse from(UserAccount user) {
        return new BalanceResponse(user.getId(), Amounts.toMajor(user.getBalanceMinor()), user.getCurrency());
    }
}
