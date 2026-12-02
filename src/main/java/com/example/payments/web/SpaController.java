package com.example.payments.web;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Routes de l'application web (SPA) : Spring renvoie la coquille index.html,
 * le routeur client prend le relais. Les routes /api/** ne sont pas concernees.
 */
@Controller
public class SpaController {

    @GetMapping({
            "/utilisateurs",
            "/utilisateurs/{id}",
            "/paiements",
            "/paiements/nouveau",
            "/paiements/{reference}",
            "/parametres"
    })
    public String forwardToApp() {
        return "forward:/index.html";
    }
}
