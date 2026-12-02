package com.example.payments;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class ListEndpointsTest extends ApiTestSupport {

    @Test
    void users_can_be_searched_by_name() {
        String name = "Liste " + UUID.randomUUID();
        UUID userId = createUser(name, "5000");

        ResponseEntity<JsonNode> response =
                rest.getForEntity("/api/users?size=100&q={q}", JsonNode.class, name);
        assertThat(response.getStatusCode().value()).isEqualTo(200);
        JsonNode page = response.getBody();
        assertThat(page.path("content").size()).isEqualTo(1);
        assertThat(page.path("content").get(0).path("id").asText()).isEqualTo(userId.toString());
        assertThat(page.path("totalElements").asLong()).isEqualTo(1);
    }

    @Test
    void payments_can_be_filtered_by_reference_and_status() {
        UUID userId = createUser("Payeur " + UUID.randomUUID(), "100000");
        ResponseEntity<JsonNode> created = pay(userId, "1500", uniqueKey(), "liste");
        assertThat(created.getStatusCode().value()).isEqualTo(201);
        String reference = created.getBody().path("reference").asText();

        JsonNode completed = rest.getForEntity(
                "/api/payments?status=COMPLETED&q={ref}", JsonNode.class, reference).getBody();
        assertThat(completed.path("totalElements").asLong()).isEqualTo(1);
        assertThat(completed.path("content").get(0).path("reference").asText()).isEqualTo(reference);

        JsonNode rejected = rest.getForEntity(
                "/api/payments?status=REJECTED&q={ref}", JsonNode.class, reference).getBody();
        assertThat(rejected.path("totalElements").asLong()).isZero();
    }

    @Test
    void unknown_status_filter_is_rejected() {
        ResponseEntity<JsonNode> response =
                rest.getForEntity("/api/payments?status=NOPE", JsonNode.class);
        assertThat(response.getStatusCode().value()).isEqualTo(400);
        assertThat(response.getBody().path("code").asText()).isEqualTo("INVALID_STATUS");
    }

    @Test
    void spa_routes_serve_the_app_shell() {
        ResponseEntity<String> settings = rest.getForEntity("/parametres", String.class);
        assertThat(settings.getStatusCode().value()).isEqualTo(200);
        assertThat(settings.getBody()).contains("class=\"app\"");

        ResponseEntity<String> newPayment = rest.getForEntity("/paiements/nouveau", String.class);
        assertThat(newPayment.getStatusCode().value()).isEqualTo(200);
        assertThat(newPayment.getBody()).contains("class=\"app\"");
    }

    @Test
    void missing_static_assets_answer_404_and_favicon_is_served() {
        ResponseEntity<JsonNode> missing = rest.getForEntity("/favicon.ico", JsonNode.class);
        assertThat(missing.getStatusCode().value()).isEqualTo(404);
        assertThat(missing.getBody().path("code").asText()).isEqualTo("NOT_FOUND");

        ResponseEntity<String> favicon = rest.getForEntity("/favicon.svg", String.class);
        assertThat(favicon.getStatusCode().value()).isEqualTo(200);
    }
}
