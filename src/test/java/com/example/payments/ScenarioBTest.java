package com.example.payments;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("Scenario B - solde insuffisant")
class ScenarioBTest extends ApiTestSupport {

    @Test
    void un_paiement_superieur_au_solde_est_rejete_sans_debit() {
        UUID user = createUser("Moussa (scenario B)", "20000");

        ResponseEntity<JsonNode> response = pay(user, "35000", uniqueKey(), "Paiement trop eleve");

        assertThat(response.getStatusCode().value()).isEqualTo(422);
        JsonNode problem = response.getBody();
        assertThat(problem.get("code").asText()).isEqualTo("INSUFFICIENT_FUNDS");
        assertThat(problem.get("paymentStatus").asText()).isEqualTo("REJECTED");
        assertThat(problem.get("availableBalance").decimalValue()).isEqualByComparingTo("20000");
        assertThat(problem.get("requestedAmount").decimalValue()).isEqualByComparingTo("35000");

        String reference = problem.get("reference").asText();
        JsonNode stored = fetchPayment(reference);
        assertThat(stored.get("status").asText()).isEqualTo("REJECTED");
        assertThat(stored.get("failureCode").asText()).isEqualTo("INSUFFICIENT_FUNDS");

        assertThat(balance(user)).isEqualByComparingTo("20000");
        assertThat(ledgerRepository.findByUserId(user)).isEmpty();
    }

    @Test
    void un_paiement_egal_au_solde_est_accepte_et_met_le_solde_a_zero() {
        UUID user = createUser("Moussa (solde exact)", "20000");

        ResponseEntity<JsonNode> response = pay(user, "20000", uniqueKey(), "Solde exact");

        assertThat(response.getStatusCode().value()).isEqualTo(201);
        assertThat(balance(user)).isEqualByComparingTo("0");
    }
}
