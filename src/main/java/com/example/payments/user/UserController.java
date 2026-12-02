package com.example.payments.user;

import com.example.payments.payment.PaymentService;
import com.example.payments.payment.dto.PaymentPageResponse;
import com.example.payments.user.dto.BalanceResponse;
import com.example.payments.user.dto.CreateUserRequest;
import com.example.payments.user.dto.UserPageResponse;
import com.example.payments.user.dto.UserResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
@Tag(name = "Utilisateurs")
public class UserController {

    private final UserService userService;
    private final PaymentService paymentService;

    public UserController(UserService userService, PaymentService paymentService) {
        this.userService = userService;
        this.paymentService = paymentService;
    }

    @PostMapping
    @Operation(summary = "Creer un utilisateur avec un solde initial")
    public ResponseEntity<UserResponse> create(@Valid @RequestBody CreateUserRequest request) {
        UserResponse created = userService.create(request);
        return ResponseEntity.created(URI.create("/api/users/" + created.id())).body(created);
    }

    @GetMapping
    @Operation(summary = "Lister les utilisateurs (recherche par nom, pagination)")
    public UserPageResponse list(@RequestParam(required = false) String q,
                                 @RequestParam(defaultValue = "0") int page,
                                 @RequestParam(defaultValue = "20") int size) {
        return userService.search(q, page, size);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consulter les informations d'un utilisateur")
    public UserResponse get(@PathVariable UUID id) {
        return UserResponse.from(userService.get(id));
    }

    @GetMapping("/{id}/balance")
    @Operation(summary = "Consulter le solde disponible d'un utilisateur")
    public BalanceResponse balance(@PathVariable UUID id) {
        return BalanceResponse.from(userService.get(id));
    }

    @GetMapping("/{id}/payments")
    @Operation(summary = "Consulter l'historique des paiements d'un utilisateur")
    public PaymentPageResponse payments(@PathVariable UUID id,
                                        @RequestParam(required = false) String status,
                                        @RequestParam(defaultValue = "0") int page,
                                        @RequestParam(defaultValue = "20") int size) {
        return paymentService.history(id, status, page, size);
    }
}
