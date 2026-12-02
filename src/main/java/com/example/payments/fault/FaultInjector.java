package com.example.payments.fault;

import org.springframework.stereotype.Component;

import java.util.UUID;

/**
 * Point d'injection de defaillance place entre le debit et le commit.
 * L'implementation par defaut ne fait rien ; les tests remplacent ce bean
 * pour prouver que le rollback fonctionne (scenario E).
 */
public interface FaultInjector {

    void afterDebit(UUID paymentId);

    @Component
    class NoOp implements FaultInjector {
        @Override
        public void afterDebit(UUID paymentId) {
            // aucune defaillance simulee
        }
    }
}
