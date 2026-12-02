package com.example.payments.payment;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

/**
 * Journal comptable en ajout seul (append-only) : chaque debit de paiement
 * laisse une trace immuable avec le solde resultant.
 */
@Entity
@Table(name = "ledger_entries")
public class LedgerEntry {

    @Id
    private UUID id;

    @Column(name = "payment_id", nullable = false)
    private UUID paymentId;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "entry_type", nullable = false, length = 10)
    private LedgerEntryType type;

    @Column(name = "amount_minor", nullable = false)
    private long amountMinor;

    @Column(name = "balance_after_minor", nullable = false)
    private long balanceAfterMinor;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected LedgerEntry() {
    }

    private LedgerEntry(UUID paymentId, UUID userId, LedgerEntryType type, long amountMinor, long balanceAfterMinor) {
        this.id = UUID.randomUUID();
        this.paymentId = paymentId;
        this.userId = userId;
        this.type = type;
        this.amountMinor = amountMinor;
        this.balanceAfterMinor = balanceAfterMinor;
    }

    public static LedgerEntry debit(UUID paymentId, UUID userId, long amountMinor, long balanceAfterMinor) {
        return new LedgerEntry(paymentId, userId, LedgerEntryType.DEBIT, amountMinor, balanceAfterMinor);
    }

    public UUID getId() {
        return id;
    }

    public UUID getPaymentId() {
        return paymentId;
    }

    public UUID getUserId() {
        return userId;
    }

    public LedgerEntryType getType() {
        return type;
    }

    public long getAmountMinor() {
        return amountMinor;
    }

    public long getBalanceAfterMinor() {
        return balanceAfterMinor;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
