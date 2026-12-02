package com.example.payments;

import com.example.payments.payment.LedgerEntryType;
import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("Scenario D - demandes simultanees")
class ScenarioDTest extends ApiTestSupport {

    @Test
    void deux_paiements_simultanes_ne_rendent_jamais_le_solde_negatif() throws Exception {
        UUID user = createUser("Client D (simultane)", "100000");

        List<ResponseEntity<JsonNode>> responses = runConcurrently(2,
                i -> pay(user, i == 0 ? "80000" : "50000", uniqueKey(), "Demande simultanee " + i));

        List<JsonNode> bodies = responses.stream().map(ResponseEntity::getBody).toList();
        long completed = bodies.stream().filter(b -> "COMPLETED".equals(statusOf(b))).count();
        long rejected = bodies.stream().filter(b -> "REJECTED".equals(statusOf(b))).count();
        assertThat(completed).as("un seul paiement doit aboutir").isEqualTo(1);
        assertThat(rejected).as("l'autre doit etre rejete").isEqualTo(1);

        BigDecimal completedAmount = bodies.stream()
                .filter(b -> "COMPLETED".equals(statusOf(b)))
                .map(b -> b.get("amount").decimalValue())
                .findFirst().orElseThrow();

        long httpCreated = responses.stream().filter(r -> r.getStatusCode().value() == 201).count();
        long httpRejected = responses.stream().filter(r -> r.getStatusCode().value() == 422).count();
        assertThat(httpCreated).isEqualTo(1);
        assertThat(httpRejected).isEqualTo(1);

        BigDecimal expectedBalance = new BigDecimal("100000").subtract(completedAmount);
        BigDecimal currentBalance = balance(user);
        assertThat(currentBalance).isEqualByComparingTo(expectedBalance);
        assertThat(currentBalance).isGreaterThanOrEqualTo(BigDecimal.ZERO);

        long debited = ledgerRepository.sumAmountByUserAndType(user, LedgerEntryType.DEBIT);
        assertThat(debited).isEqualTo(completedAmount.longValueExact());
        assertThat(ledgerRepository.findByUserId(user)).hasSize(1);
        assertThat(currentBalance.longValueExact() + debited).isEqualTo(100_000L);
    }
}
