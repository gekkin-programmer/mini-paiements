package com.example.payments.error;

public class PaymentProcessingException extends RuntimeException {

    private final String reference;
    private final String failureCode;

    public PaymentProcessingException(String reference, String failureCode) {
        super("Le paiement " + reference + " a echoue : " + failureCode);
        this.reference = reference;
        this.failureCode = failureCode;
    }

    public String getReference() {
        return reference;
    }

    public String getFailureCode() {
        return failureCode;
    }
}
