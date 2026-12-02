package com.example.payments;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

@DisplayName("Validation - montants, cles et ressources")
class ValidationTest extends ApiTestSupport {

    @Test
    void un_montant_decimal_est_refuse_car_le_fcfa_n_a_pas_de_sous_unite() {
        UUID user = createUser("Client V (decimal)", "100000");

        ResponseEntity<JsonNode> response = pay(user, "30000.5", uniqueKey(), "Montant decimal");

        assertThat(response.getStatusCode().value()).isEqualTo(400);
        assertThat(response.getBody().get("code").asText()).isEqualTo("INVALID_AMOUNT");
        assertThat(balance(user)).isEqualByComparingTo("100000");
    }

    @Test
    void les_montants_nuls_ou_negatifs_sont_refuses() {
        UUID user = createUser("Client V (signe)", "100000");

        assertThat(pay(user, "0", uniqueKey(), null).getStatusCode().value()).isEqualTo(400);
        assertThat(pay(user, "-100", uniqueKey(), null).getStatusCode().value()).isEqualTo(400);
        assertThat(balance(user)).isEqualByComparingTo("100000");
    }

    @Test
    void le_header_idempotency_key_est_obligatoire() {
        UUID user = createUser("Client V (header)", "100000");

        ResponseEntity<JsonNode> response = payWithoutKey(user, "1000");

        assertThat(response.getStatusCode().value()).isEqualTo(400);
        assertThat(response.getBody().get("code").asText()).isEqualTo("MISSING_IDEMPOTENCY_KEY");
    }

    @Test
    void une_cle_vide_est_refusee() {
        UUID user = createUser("Client V (cle vide)", "100000");

        ResponseEntity<JsonNode> response = pay(user, "1000", "   ", null);

        assertThat(response.getStatusCode().value()).isEqualTo(400);
        assertThat(response.getBody().get("code").asText()).isEqualTo("IDEMPOTENCY_KEY_INVALID");
    }

    @Test
    void un_utilisateur_inconnu_est_refuse_avant_tout_debit() {
        UUID unknown = UUID.randomUUID();

        ResponseEntity<JsonNode> response = pay(unknown, "1000", uniqueKey(), null);

        assertThat(response.getStatusCode().value()).isEqualTo(404);
        assertThat(response.getBody().get("code").asText()).isEqualTo("USER_NOT_FOUND");
    }

    @Test
    void une_reference_inconnue_renvoie_404() {
        ResponseEntity<JsonNode> response =
                rest.getForEntity("/api/payments/{reference}", JsonNode.class, "PAY-INCONNU");

        assertThat(response.getStatusCode().value()).isEqualTo(404);
        assertThat(response.getBody().get("code").asText()).isEqualTo("PAYMENT_NOT_FOUND");
    }

    @Test
    void un_solde_initial_negatif_ou_decimal_est_refuse() {
        assertThat(createUserRaw("Client V (solde negatif)", new BigDecimal("-1"), "XOF")
                .getStatusCode().value()).isEqualTo(400);
        assertThat(createUserRaw("Client V (solde decimal)", new BigDecimal("100.25"), "XOF")
                .getStatusCode().value()).isEqualTo(400);
    }

    @Test
    void une_devise_non_supportee_est_refusee() {
        ResponseEntity<JsonNode> response = createUserRaw("Client V (EUR)", new BigDecimal("1000"), "EUR");

        assertThat(response.getStatusCode().value()).isEqualTo(400);
        assertThat(response.getBody().get("code").asText()).isEqualTo("UNSUPPORTED_CURRENCY");
    }

    @Test
    void un_nom_vide_est_refuse() {
        ResponseEntity<JsonNode> response = createUserRaw("   ", new BigDecimal("1000"), "XOF");

        assertThat(response.getStatusCode().value()).isEqualTo(400);
        assertThat(response.getBody().get("code").asText()).isEqualTo("VALIDATION_ERROR");
    }

    @Test
    void la_pagination_et_le_filtre_de_statut_sont_valides() {
        UUID user = createUser("Client V (pagination)", "100000");

        assertThat(rest.getForEntity("/api/users/{id}/payments?size=0", JsonNode.class, user)
                .getStatusCode().value()).isEqualTo(400);
        assertThat(rest.getForEntity("/api/users/{id}/payments?status=BOGUS", JsonNode.class, user)
                .getStatusCode().value()).isEqualTo(400);
    }

    private ResponseEntity<JsonNode> createUserRaw(String name, BigDecimal balance, String currency) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("name", name);
        body.put("initialBalance", balance);
        body.put("currency", currency);
        return rest.postForEntity("/api/users", body, JsonNode.class);
    }
}
