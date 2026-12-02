package com.example.payments;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("Scenario A - paiement normal")
class ScenarioATest extends ApiTestSupport {

    @Test
    void un_paiement_valide_est_enregistre_et_debite_le_solde() {
        UUID user = createUser("Awa (scenario A)", "100000");

        ResponseEntity<JsonNode> response = pay(user, "30000", uniqueKey(), "Achat de fournitures");

        assertThat(response.getStatusCode().value()).isEqualTo(201);
        JsonNode payment = response.getBody();
        assertThat(payment.get("status").asText()).isEqualTo("COMPLETED");
        assertThat(payment.get("amount").decimalValue()).isEqualByComparingTo("30000");
        assertThat(payment.get("currency").asText()).isEqualTo("XOF");
        assertThat(payment.get("reference").asText()).startsWith("PAY-");

        String reference = payment.get("reference").asText();
        assertThat(balance(user)).isEqualByComparingTo("70000");
        assertThat(fetchPayment(reference).get("status").asText()).isEqualTo("COMPLETED");

        JsonNode page = history(user, null);
        assertThat(page.get("totalElements").asLong()).isEqualTo(1);
        assertThat(page.get("content").get(0).get("reference").asText()).isEqualTo(reference);

        var entries = ledgerRepository.findByUserId(user);
        assertThat(entries).hasSize(1);
        assertThat(entries.get(0).getAmountMinor()).isEqualTo(30_000L);
        assertThat(entries.get(0).getBalanceAfterMinor()).isEqualTo(70_000L);
    }

    @Test
    void l_historique_peut_etre_filtre_par_statut() {
        UUID user = createUser("Awa (filtre)", "100000");
        pay(user, "30000", uniqueKey(), "Paiement complete");

        assertThat(history(user, "COMPLETED").get("totalElements").asLong()).isEqualTo(1);
        assertThat(history(user, "REJECTED").get("totalElements").asLong()).isZero();
    }
}
