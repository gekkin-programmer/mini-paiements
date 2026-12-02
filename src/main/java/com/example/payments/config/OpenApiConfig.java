package com.example.payments.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI paymentsOpenApi() {
        return new OpenAPI().info(new Info()
                .title("Mini systeme de paiement")
                .version("1.0.0")
                .description("API de gestion de paiements : idempotence par cle, "
                        + "transactions atomiques, verrou pessimiste et journal comptable."));
    }
}
