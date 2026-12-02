package com.example.payments.money;

import com.example.payments.error.ApiException;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;

/**
 * Le FCFA (XOF) n'a pas de sous-unite : les montants sont des entiers.
 * En interne, tout est manipule en {@code long} (unites mineures), jamais en {@code double}.
 */
public final class Amounts {

    public static final String XOF = "XOF";
    private static final BigDecimal MAX_MINOR = new BigDecimal("1000000000000");

    private Amounts() {
    }

    /** Montant strictement positif et entier. */
    public static long positiveMinor(BigDecimal amount) {
        long value = integralMinor(amount);
        if (value <= 0) {
            throw invalidAmount("Le montant doit etre strictement positif.");
        }
        return value;
    }

    /** Montant positif ou nul et entier (solde initial). */
    public static long nonNegativeMinor(BigDecimal amount) {
        long value = integralMinor(amount);
        if (value < 0) {
            throw invalidAmount("Le montant doit etre positif ou nul.");
        }
        return value;
    }

    public static BigDecimal toMajor(long minor) {
        return BigDecimal.valueOf(minor);
    }

    private static long integralMinor(BigDecimal amount) {
        if (amount == null) {
            throw invalidAmount("Le montant est obligatoire.");
        }
        if (amount.stripTrailingZeros().scale() > 0) {
            throw invalidAmount("Le montant doit etre un entier : le FCFA n'a pas de sous-unite.");
        }
        if (amount.compareTo(MAX_MINOR) > 0) {
            throw invalidAmount("Le montant depasse la limite autorisee.");
        }
        return amount.stripTrailingZeros().longValueExact();
    }

    private static ApiException invalidAmount(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, "INVALID_AMOUNT", message);
    }
}
