package com.example.payments.payment;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface PaymentRepository extends JpaRepository<Payment, UUID> {

    Optional<Payment> findByReference(String reference);

    Optional<Payment> findByIdempotencyKey(String idempotencyKey);

    Page<Payment> findByUserId(UUID userId, Pageable pageable);

    Page<Payment> findByUserIdAndStatus(UUID userId, PaymentStatus status, Pageable pageable);

    Page<Payment> findByStatus(PaymentStatus status, Pageable pageable);

    Page<Payment> findByReferenceContainingIgnoreCase(String reference, Pageable pageable);

    Page<Payment> findByStatusAndReferenceContainingIgnoreCase(PaymentStatus status, String reference, Pageable pageable);

    @Query("select coalesce(sum(p.amountMinor), 0) from Payment p where p.userId = :userId and p.status = :status")
    long sumAmountByUserAndStatus(@Param("userId") UUID userId, @Param("status") PaymentStatus status);
}
