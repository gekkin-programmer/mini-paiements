package com.example.payments.payment;

import com.example.payments.payment.dto.PaymentPageResponse;
import com.example.payments.payment.dto.PaymentRequest;
import com.example.payments.payment.dto.PaymentResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/payments")
@Tag(name = "Paiements")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping
    @Operation(summary = "Effectuer un paiement (idempotent via le header Idempotency-Key)")
    public ResponseEntity<PaymentResponse> create(
            @Parameter(description = "Cle unique de la demande ; un rejeu avec la meme cle ne debite pas deux fois",
                    required = true, example = "demande-2026-0001")
            @RequestHeader("Idempotency-Key") String idempotencyKey,
            @Valid @RequestBody PaymentRequest request) {
        PaymentService.Submission submission = paymentService.submit(idempotencyKey, request);
        HttpStatus status = submission.replayed() ? HttpStatus.OK : HttpStatus.CREATED;
        return ResponseEntity.status(status).body(PaymentResponse.from(submission.payment()));
    }

    @GetMapping
    @Operation(summary = "Lister les paiements (filtres statut et reference, pagination)")
    public PaymentPageResponse list(@RequestParam(required = false) String status,
                                    @RequestParam(required = false) String q,
                                    @RequestParam(defaultValue = "0") int page,
                                    @RequestParam(defaultValue = "20") int size) {
        return paymentService.search(status, q, page, size);
    }

    @GetMapping("/{reference}")
    @Operation(summary = "Consulter un paiement a partir de sa reference")
    public PaymentResponse get(@PathVariable String reference) {
        return PaymentResponse.from(paymentService.findByReference(reference));
    }
}
