package com.example.payments.user;

import com.example.payments.error.ApiException;
import com.example.payments.error.NotFoundException;
import com.example.payments.money.Amounts;
import com.example.payments.support.Pagination;
import com.example.payments.user.dto.CreateUserRequest;
import com.example.payments.user.dto.UserPageResponse;
import com.example.payments.user.dto.UserResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.Locale;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public UserResponse create(CreateUserRequest request) {
        String name = request.name().trim();
        long balanceMinor = Amounts.nonNegativeMinor(request.initialBalance());
        String currency = normalizeCurrency(request.currency());
        UserAccount user = userRepository.save(
                UserAccount.create(UUID.randomUUID(), name, balanceMinor, currency));
        return UserResponse.from(user);
    }

    public UserAccount get(UUID id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("USER_NOT_FOUND", "Utilisateur introuvable : " + id));
    }

    public UserPageResponse search(String query, int page, int size) {
        Pageable pageable = Pagination.newestFirst(page, size);
        Page<UserAccount> result = (query == null || query.isBlank())
                ? userRepository.findAll(pageable)
                : userRepository.findByNameContainingIgnoreCase(query.trim(), pageable);
        return UserPageResponse.from(result);
    }

    private String normalizeCurrency(String raw) {
        if (raw == null || raw.isBlank()) {
            return Amounts.XOF;
        }
        String currency = raw.trim().toUpperCase(Locale.ROOT);
        if (!currency.equals(Amounts.XOF)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "UNSUPPORTED_CURRENCY",
                    "Seule la devise XOF (FCFA) est prise en charge.");
        }
        return currency;
    }
}
