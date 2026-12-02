package com.example.payments.support;

import java.util.Locale;
import java.util.UUID;

public final class References {

    private References() {
    }

    public static String next() {
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 20).toUpperCase(Locale.ROOT);
        return "PAY-" + suffix;
    }
}
