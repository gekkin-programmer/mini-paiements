package com.example.payments.payment;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface LedgerRepository extends JpaRepository<LedgerEntry, UUID> {

    List<LedgerEntry> findByPaymentId(UUID paymentId);

    List<LedgerEntry> findByUserId(UUID userId);

    @Query("select coalesce(sum(l.amountMinor), 0) from LedgerEntry l where l.userId = :userId and l.type = :type")
    long sumAmountByUserAndType(@Param("userId") UUID userId, @Param("type") LedgerEntryType type);
}
