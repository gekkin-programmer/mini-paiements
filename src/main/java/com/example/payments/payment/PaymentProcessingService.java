package com.example.payments.payment;

import com.example.payments.error.InsufficientFundsException;
import com.example.payments.error.NotFoundException;
import com.example.payments.user.UserAccount;
import com.example.payments.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PaymentProcessingService {

    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final LedgerRepository ledgerRepository;
    private final com.example.payments.fault.FaultInjector faultInjector;

    public PaymentProcessingService(PaymentRepository paymentRepository,
                                    UserRepository userRepository,
                                    LedgerRepository ledgerRepository,
                                    com.example.payments.fault.FaultInjector faultInjector) {
        this.paymentRepository = paymentRepository;
        this.userRepository = userRepository;
        this.ledgerRepository = ledgerRepository;
        this.faultInjector = faultInjector;
    }

    /**
     * Transaction atomique : verrou pessimiste sur l'utilisateur, controle du
     * solde, debit, ecriture comptable et passage a COMPLETED. Toute exception
     * provoque un rollback complet (aucun debit, aucune ecriture).
     */
    @Transactional
    public void execute(java.util.UUID paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalStateException("Paiement introuvable : " + paymentId));
        if (payment.getStatus() != PaymentStatus.PENDING) {
            throw new IllegalStateException("Le paiement " + payment.getReference() + " n'est pas en attente.");
        }

        UserAccount user = userRepository.findByIdForUpdate(payment.getUserId())
                .orElseThrow(() -> new NotFoundException("USER_NOT_FOUND",
                        "Utilisateur introuvable : " + payment.getUserId()));

        if (user.getBalanceMinor() < payment.getAmountMinor()) {
            throw new InsufficientFundsException(null, user.getBalanceMinor(), payment.getAmountMinor());
        }

        user.debit(payment.getAmountMinor());
        ledgerRepository.save(LedgerEntry.debit(payment.getId(), user.getId(),
                payment.getAmountMinor(), user.getBalanceMinor()));

        faultInjector.afterDebit(payment.getId());

        payment.markCompleted();
    }
}
