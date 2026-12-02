package com.example.payments.error;

/**
 * Levee dans la transaction de traitement : provoque le rollback (aucun debit
 * ni ecriture comptable), puis le paiement est marque REJECTED dans une
 * transaction distincte.
 */
public class InsufficientFundsException extends RuntimeException {

    private final String reference;
    private final long availableMinor;
    private final long requestedMinor;

    public InsufficientFundsException(String reference, long availableMinor, long requestedMinor) {
        super("Solde insuffisant");
        this.reference = reference;
        this.availableMinor = availableMinor;
        this.requestedMinor = requestedMinor;
    }

    public String getReference() {
        return reference;
    }

    public long getAvailableMinor() {
        return availableMinor;
    }

    public long getRequestedMinor() {
        return requestedMinor;
    }
}
