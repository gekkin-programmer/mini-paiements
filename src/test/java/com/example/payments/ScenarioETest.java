package com.example.payments;

import com.example.payments.fault.FaultInjector;
import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.ResponseEntity;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;

@DisplayName("Scenario E - erreur pendant le traitement")
class ScenarioETest extends ApiTestSupport {

    @MockBean
    private FaultInjector faultInjector;

    @BeforeEach
    void simuler_une_panne_apres_le_debit() {
        doThrow(new IllegalStateException("panne simulee"))
                .when(faultInjector).afterDebit(any());
    }

    @Test
    void une_erreur_annule_le_debit_et_laisse_un_paiement_failed() {
        UUID user = createUser("Client E (panne)", "100000");
        String key = uniqueKey();

        ResponseEntity<JsonNode> response = pay(user, "30000", key, "Paiement avec panne");

        assertThat(response.getStatusCode().value()).isEqualTo(500);
        JsonNode problem = response.getBody();
        assertThat(problem.get("code").asText()).isEqualTo("PAYMENT_FAILED");
        assertThat(problem.get("paymentStatus").asText()).isEqualTo("FAILED");

        String reference = problem.get("reference").asText();
        JsonNode stored = fetchPayment(reference);
        assertThat(stored.get("status").asText()).isEqualTo("FAILED");
        assertThat(stored.get("failureCode").asText()).isEqualTo("PROCESSING_ERROR");

        assertThat(balance(user)).as("le solde ne doit pas bouger").isEqualByComparingTo("100000");
        assertThat(ledgerRepository.findByUserId(user)).as("aucune ecriture comptable").isEmpty();
    }

    @Test
    void l_idempotence_couvre_aussi_les_echecs() {
        UUID user = createUser("Client E (rejeu)", "100000");
        String key = uniqueKey();

        pay(user, "30000", key, "Paiement avec panne");
        ResponseEntity<JsonNode> replay = pay(user, "30000", key, "Paiement avec panne");

        assertThat(replay.getStatusCode().value()).isEqualTo(200);
        assertThat(replay.getBody().get("status").asText()).isEqualTo("FAILED");
        assertThat(balance(user)).isEqualByComparingTo("100000");
    }

    @Test
    void le_systeme_reste_utilisable_apres_une_erreur() {
        UUID user = createUser("Client E (recuperation)", "100000");
        pay(user, "30000", uniqueKey(), "Echec");
        assertThat(balance(user)).isEqualByComparingTo("100000");

        // La panne est resolue : une nouvelle demande doit aboutir normalement.
        org.mockito.Mockito.reset(faultInjector);

        ResponseEntity<JsonNode> retry = pay(user, "25000", uniqueKey(), "Nouvelle tentative");

        assertThat(retry.getStatusCode().value()).isEqualTo(201);
        assertThat(retry.getBody().get("status").asText()).isEqualTo("COMPLETED");
        assertThat(balance(user)).isEqualByComparingTo("75000");
    }
}
