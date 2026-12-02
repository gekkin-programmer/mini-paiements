package com.example.payments;

import com.example.payments.payment.LedgerRepository;
import com.example.payments.payment.PaymentRepository;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.function.IntFunction;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
public abstract class ApiTestSupport {

    @Autowired
    protected TestRestTemplate rest;

    @Autowired
    protected PaymentRepository paymentRepository;

    @Autowired
    protected LedgerRepository ledgerRepository;

    protected UUID createUser(String name, String initialBalance) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("name", name);
        body.put("initialBalance", new BigDecimal(initialBalance));
        body.put("currency", "XOF");
        ResponseEntity<JsonNode> response = rest.postForEntity("/api/users", body, JsonNode.class);
        assertThat(response.getStatusCode().value()).as("creation utilisateur").isEqualTo(201);
        return UUID.fromString(response.getBody().get("id").asText());
    }

    protected ResponseEntity<JsonNode> pay(UUID userId, String amount, String idempotencyKey, String description) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Idempotency-Key", idempotencyKey);
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("userId", userId.toString());
        body.put("amount", new BigDecimal(amount));
        body.put("description", description);
        return rest.exchange("/api/payments", HttpMethod.POST, new HttpEntity<>(body, headers), JsonNode.class);
    }

    protected ResponseEntity<JsonNode> payWithoutKey(UUID userId, String amount) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("userId", userId.toString());
        body.put("amount", new BigDecimal(amount));
        return rest.postForEntity("/api/payments", body, JsonNode.class);
    }

    protected BigDecimal balance(UUID userId) {
        ResponseEntity<JsonNode> response =
                rest.getForEntity("/api/users/{id}/balance", JsonNode.class, userId);
        assertThat(response.getStatusCode().value()).isEqualTo(200);
        return response.getBody().get("balance").decimalValue();
    }

    protected JsonNode fetchPayment(String reference) {
        ResponseEntity<JsonNode> response =
                rest.getForEntity("/api/payments/{reference}", JsonNode.class, reference);
        assertThat(response.getStatusCode().value()).as("paiement " + reference).isEqualTo(200);
        return response.getBody();
    }

    protected JsonNode history(UUID userId, String statusFilter) {
        String url = "/api/users/{id}/payments?size=100" + (statusFilter == null ? "" : "&status=" + statusFilter);
        ResponseEntity<JsonNode> response = rest.getForEntity(url, JsonNode.class, userId);
        assertThat(response.getStatusCode().value()).isEqualTo(200);
        return response.getBody();
    }

    protected static String uniqueKey() {
        return UUID.randomUUID().toString();
    }

    /** Statut metier d'une reponse : paiement complet ou ProblemDetail (paymentStatus). */
    protected static String statusOf(JsonNode body) {
        JsonNode paymentStatus = body.get("paymentStatus");
        return paymentStatus != null ? paymentStatus.asText() : body.get("status").asText();
    }

    /**
     * Lance {@code threads} appels le plus simultanement possible (barriere de depart).
     */
    protected <T> List<T> runConcurrently(int threads, IntFunction<T> task) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(threads);
        CountDownLatch ready = new CountDownLatch(threads);
        CountDownLatch start = new CountDownLatch(1);
        try {
            List<Future<T>> futures = new ArrayList<>();
            for (int i = 0; i < threads; i++) {
                int index = i;
                futures.add(pool.submit(() -> {
                    ready.countDown();
                    start.await(30, TimeUnit.SECONDS);
                    return task.apply(index);
                }));
            }
            assertThat(ready.await(30, TimeUnit.SECONDS)).as("threads prets").isTrue();
            start.countDown();
            List<T> results = new ArrayList<>();
            for (Future<T> future : futures) {
                results.add(future.get(90, TimeUnit.SECONDS));
            }
            return results;
        } finally {
            pool.shutdownNow();
        }
    }
}
