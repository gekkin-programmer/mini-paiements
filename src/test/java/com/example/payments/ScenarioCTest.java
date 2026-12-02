package com.example.payments;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("Scenario C - demande repetee (idempotence)")
class ScenarioCTest extends ApiTestSupport {

    @Test
    void rejouer_la_meme_cle_ne_debite_qu_une_seule_fois() {
        UUID user = createUser("Client C (rejeu)", "100000");
        String key = uniqueKey();

        ResponseEntity<JsonNode> first = pay(user, "30000", key, "Achat");
        ResponseEntity<JsonNode> second = pay(user, "30000", key, "Achat");

        assertThat(first.getStatusCode().value()).isEqualTo(201);
        assertThat(second.getStatusCode().value()).isEqualTo(200);
        String reference = first.getBody().get("reference").asText();
        assertThat(second.getBody().get("reference").asText()).isEqualTo(reference);

        assertThat(balance(user)).isEqualByComparingTo("70000");
        assertThat(history(user, null).get("totalElements").asLong()).isEqualTo(1);
        assertThat(ledgerRepository.findByUserId(user)).hasSize(1);
    }

    @Test
    void reutiliser_la_cle_avec_une_autre_demande_est_refuse() {
        UUID user = createUser("Client C (conflit)", "100000");
        String key = uniqueKey();
        pay(user, "30000", key, "Achat");

        ResponseEntity<JsonNode> conflict = pay(user, "10000", key, "Achat");

        assertThat(conflict.getStatusCode().value()).isEqualTo(409);
        assertThat(conflict.getBody().get("code").asText()).isEqualTo("IDEMPOTENCY_CONFLICT");
        assertThat(balance(user)).isEqualByComparingTo("70000");
    }

    @Test
    void deux_requetes_simultanees_avec_la_meme_cle_ne_debitent_qu_une_fois() throws Exception {
        UUID user = createUser("Client C (concurrent)", "100000");
        String key = uniqueKey();

        List<ResponseEntity<JsonNode>> responses =
                runConcurrently(2, i -> pay(user, "30000", key, "Concurrent"));

        assertThat(responses).allSatisfy(r -> assertThat(r.getStatusCode().is2xxSuccessful()).isTrue());
        String reference = responses.get(0).getBody().get("reference").asText();
        assertThat(responses.get(1).getBody().get("reference").asText()).isEqualTo(reference);

        assertThat(balance(user)).isEqualByComparingTo("70000");
        assertThat(history(user, null).get("totalElements").asLong()).isEqualTo(1);
        assertThat(ledgerRepository.findByUserId(user)).hasSize(1);
    }
}
