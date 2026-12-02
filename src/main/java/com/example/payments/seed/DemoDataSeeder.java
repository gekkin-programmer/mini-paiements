package com.example.payments.seed;

import com.example.payments.money.Amounts;
import com.example.payments.user.UserAccount;
import com.example.payments.user.UserRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.util.UUID;

/**
 * Cree deux utilisateurs de demonstration (scenarios A et B) au premier demarrage.
 */
@Component
@Profile("!test")
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DemoDataSeeder implements ApplicationRunner {

    public static final UUID DEMO_USER_1_ID = UUID.fromString("11111111-1111-1111-1111-111111111111");
    public static final UUID DEMO_USER_2_ID = UUID.fromString("22222222-2222-2222-2222-222222222222");

    private final UserRepository userRepository;

    public DemoDataSeeder(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (userRepository.findById(DEMO_USER_1_ID).isEmpty()) {
            userRepository.save(UserAccount.create(DEMO_USER_1_ID, "brayan harry", 100_000, Amounts.XOF));
        }
        if (userRepository.findById(DEMO_USER_2_ID).isEmpty()) {
            userRepository.save(UserAccount.create(DEMO_USER_2_ID, "Gekkin dev", 20_000, Amounts.XOF));
        }
    }
}
