package com.example.payments.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "user_accounts")
public class UserAccount {

    @Id
    private UUID id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(name = "balance_minor", nullable = false)
    private long balanceMinor;

    @Column(nullable = false, length = 3)
    private String currency;

    @Version
    @Column(nullable = false)
    private long version;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected UserAccount() {
    }

    private UserAccount(UUID id, String name, long balanceMinor, String currency) {
        this.id = id;
        this.name = name;
        this.balanceMinor = balanceMinor;
        this.currency = currency;
    }

    public static UserAccount create(UUID id, String name, long balanceMinor, String currency) {
        return new UserAccount(id, name, balanceMinor, currency);
    }

    public void debit(long amountMinor) {
        if (amountMinor <= 0) {
            throw new IllegalArgumentException("Le montant du debit doit etre positif.");
        }
        if (balanceMinor < amountMinor) {
            throw new IllegalStateException("Le solde ne peut pas devenir negatif.");
        }
        balanceMinor -= amountMinor;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public long getBalanceMinor() {
        return balanceMinor;
    }

    public String getCurrency() {
        return currency;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
