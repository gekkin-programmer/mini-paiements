package com.example.payments.payment;

import com.example.payments.error.ApiException;
import com.example.payments.error.IdempotencyConflictException;
import com.example.payments.error.InsufficientFundsException;
import com.example.payments.error.NotFoundException;
import com.example.payments.error.PaymentProcessingException;
import com.example.payments.money.Amounts;
import com.example.payments.payment.dto.PaymentPageResponse;
import com.example.payments.payment.dto.PaymentRequest;
import com.example.payments.support.Hashes;
import com.example.payments.support.Pagination;
import com.example.payments.support.References;
import com.example.payments.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.Locale;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Consumer;

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);

    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final PaymentProcessingService processingService;
    private final TransactionTemplate transactionTemplate;

    public PaymentService(PaymentRepository paymentRepository,
                          UserRepository userRepository,
                          PaymentProcessingService processingService,
                          PlatformTransactionManager transactionManager) {
        this.paymentRepository = paymentRepository;
        this.userRepository = userRepository;
        this.processingService = processingService;
        this.transactionTemplate = new TransactionTemplate(transactionManager);
    }

    public record Submission(Payment payment, boolean replayed) {
    }

    /**
     * Flux en deux phases :
     * 1. Le paiement PENDING est persiste et committe (il existera meme si le
     *    traitement echoue, pour la tracabilite).
     * 2. Le traitement (verrou + debit + ledger + statut) est atomique. En cas
     *    d'echec, il est annule par rollback puis le statut est mis a jour
     *    dans une transaction distincte.
     */
    public Submission submit(String idempotencyKey, PaymentRequest request) {
        String key = normalizeKey(idempotencyKey);
        long amountMinor = Amounts.positiveMinor(request.amount());
        String description = request.description() == null ? null : request.description().trim();
        String requestHash = Hashes.sha256(request.userId() + "|" + amountMinor + "|" + Amounts.XOF + "|"
                + (description == null ? "" : description));

        Optional<Payment> existing = paymentRepository.findByIdempotencyKey(key);
        if (existing.isPresent()) {
            return replay(existing.get(), requestHash);
        }

        if (!userRepository.existsById(request.userId())) {
            throw new NotFoundException("USER_NOT_FOUND", "Utilisateur introuvable : " + request.userId());
        }

        Payment payment = Payment.pending(References.next(), request.userId(), amountMinor, Amounts.XOF,
                key, requestHash, description);
        try {
            payment = paymentRepository.saveAndFlush(payment);
        } catch (DataIntegrityViolationException e) {
            // Course entre deux requetes portant la meme cle : la gagnante a
            // insere, on renvoie son paiement.
            Payment winner = paymentRepository.findByIdempotencyKey(key).orElseThrow(() -> e);
            return replay(winner, requestHash);
        }

        try {
            processingService.execute(payment.getId());
            Payment completed = paymentRepository.findById(payment.getId()).orElseThrow();
            return new Submission(completed, false);
        } catch (InsufficientFundsException e) {
            Payment rejected = finalize(payment.getId(), p -> p.markRejected("INSUFFICIENT_FUNDS",
                    "Solde insuffisant : disponible " + Amounts.toMajor(e.getAvailableMinor()) + " " + Amounts.XOF));
            throw new InsufficientFundsException(rejected.getReference(), e.getAvailableMinor(), amountMinor);
        } catch (NotFoundException e) {
            finalize(payment.getId(), p -> p.markFailed("USER_NOT_FOUND", e.getMessage()));
            throw new PaymentProcessingException(payment.getReference(), "USER_NOT_FOUND");
        } catch (RuntimeException e) {
            finalize(payment.getId(), p -> p.markFailed("PROCESSING_ERROR",
                    "Erreur technique pendant le traitement du paiement"));
            log.error("Echec du traitement du paiement {}", payment.getReference(), e);
            throw new PaymentProcessingException(payment.getReference(), "PROCESSING_ERROR");
        }
    }

    public Payment findByReference(String reference) {
        return paymentRepository.findByReference(reference)
                .orElseThrow(() -> new NotFoundException("PAYMENT_NOT_FOUND", "Paiement introuvable : " + reference));
    }

    public PaymentPageResponse history(UUID userId, String status, int page, int size) {
        if (!userRepository.existsById(userId)) {
            throw new NotFoundException("USER_NOT_FOUND", "Utilisateur introuvable : " + userId);
        }
        Pageable pageable = Pagination.newestFirst(page, size);

        Page<Payment> result;
        if (status == null || status.isBlank()) {
            result = paymentRepository.findByUserId(userId, pageable);
        } else {
            result = paymentRepository.findByUserIdAndStatus(userId, parseStatus(status), pageable);
        }
        return PaymentPageResponse.from(result);
    }

    public PaymentPageResponse search(String status, String query, int page, int size) {
        Pageable pageable = Pagination.newestFirst(page, size);
        PaymentStatus parsed = (status == null || status.isBlank()) ? null : parseStatus(status);
        boolean hasQuery = query != null && !query.isBlank();
        String needle = hasQuery ? query.trim() : null;

        Page<Payment> result;
        if (parsed == null) {
            result = hasQuery
                    ? paymentRepository.findByReferenceContainingIgnoreCase(needle, pageable)
                    : paymentRepository.findAll(pageable);
        } else {
            result = hasQuery
                    ? paymentRepository.findByStatusAndReferenceContainingIgnoreCase(parsed, needle, pageable)
                    : paymentRepository.findByStatus(parsed, pageable);
        }
        return PaymentPageResponse.from(result);
    }

    private PaymentStatus parseStatus(String status) {
        try {
            return PaymentStatus.valueOf(status.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_STATUS", "Statut inconnu : " + status);
        }
    }

    private Submission replay(Payment payment, String requestHash) {
        if (!payment.getRequestHash().equals(requestHash)) {
            throw new IdempotencyConflictException(
                    "La cle d'idempotence a deja ete utilisee avec une demande differente.");
        }
        return new Submission(payment, true);
    }

    private Payment finalize(UUID paymentId, Consumer<Payment> transition) {
        return transactionTemplate.execute(status -> {
            Payment payment = paymentRepository.findById(paymentId).orElseThrow();
            if (payment.getStatus() != PaymentStatus.PENDING) {
                return payment;
            }
            transition.accept(payment);
            return paymentRepository.save(payment);
        });
    }

    private String normalizeKey(String key) {
        String normalized = key == null ? "" : key.trim();
        if (normalized.isEmpty() || normalized.length() > 128) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "IDEMPOTENCY_KEY_INVALID",
                    "Le header Idempotency-Key est obligatoire (1 a 128 caracteres).");
        }
        return normalized;
    }
}
