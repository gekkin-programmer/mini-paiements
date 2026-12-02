package com.example.payments;

import com.example.payments.payment.LedgerEntryType;
import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("Concurrence - charge simultanee et invariant de conservation")
class StressTest extends ApiTestSupport {

    @Test
    void dix_paiements_simultanes_respectent_la_conservation_du_solde() throws Exception {
        UUID user = createUser("Client Stress", "100000");

        List<ResponseEntity<JsonNode>> responses = runConcurrently(10,
                i -> pay(user, "30000", uniqueKey(), "Stress " + i));

        List<JsonNode> bodies = responses.stream().map(ResponseEntity::getBody).toList();
        long completed = bodies.stream().filter(b -> "COMPLETED".equals(statusOf(b))).count();
        long rejected = bodies.stream().filter(b -> "REJECTED".equals(statusOf(b))).count();

        assertThat(completed).as("3 x 30000 tiennent dans 100000").isEqualTo(3);
        assertThat(rejected).as("les 7 autres sont rejetes").isEqualTo(7);

        assertThat(balance(user)).isEqualByComparingTo("10000");

        long debited = ledgerRepository.sumAmountByUserAndType(user, LedgerEntryType.DEBIT);
        assertThat(debited).isEqualTo(90_000L);
        assertThat(ledgerRepository.findByUserId(user)).hasSize(3);
        assertThat(balance(user).longValueExact() + debited).isEqualTo(100_000L);

        Set<String> references = bodies.stream()
                .map(b -> b.get("reference").asText())
                .collect(Collectors.toSet());
        assertThat(references).as("chaque paiement possede une reference unique").hasSize(10);
    }
}
