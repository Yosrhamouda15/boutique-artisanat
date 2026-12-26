package com.example.backend.controller;

import com.example.backend.dto.UtilisateurDemande;
import com.example.backend.entity.Role;
import com.example.backend.entity.Utilisateur;
import com.example.backend.service.UtilisateurService;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class UtilisateurController {
    private final UtilisateurService service;

    public UtilisateurController(UtilisateurService service) { this.service = service; }

    // code demande pour creer un compte admin, livreur ou artisan
    @Value("${boutique.code-equipe:EQUIPE2026}")
    private String codeEquipe;

    // le role depend du domaine de l'email
    @PostMapping("/auth/inscription")
    public Utilisateur inscription(@RequestBody UtilisateurDemande d) {
        String email = d.email() == null ? "" : d.email().toLowerCase();
        Role role = email.endsWith("@admin.com") ? Role.ADMIN
            : email.endsWith("@boutique.tn") ? Role.LIVREUR
            : email.endsWith("@artisan.tn") ? Role.ARTISAN
            : Role.CLIENT;
        if (role != Role.CLIENT && !codeEquipe.equals(d.code())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Code d'equipe incorrect");
        }
        if (!email.endsWith("@gmail.com") && !email.endsWith("@admin.com")
            && !email.endsWith("@boutique.tn") && !email.endsWith("@artisan.tn")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Email invalide : utilisez @gmail.com, @admin.com, @boutique.tn ou @artisan.tn");
        }
        return service.create(d, role);
    }

    @PostMapping("/auth/connexion")
    public Utilisateur connexion(@RequestBody UtilisateurDemande d) {
        return service.connexion(d);
    }

    @GetMapping("/utilisateurs")
    public List<Utilisateur> all() { return service.findAll(); }

    @GetMapping("/utilisateurs/{id}")
    public Utilisateur one(@PathVariable Long id) { return service.findById(id); }

    @PostMapping("/utilisateurs")
    public Utilisateur create(@RequestBody UtilisateurDemande d) {
        return service.create(d, d.role() != null ? d.role() : Role.CLIENT);
    }

    @PutMapping("/utilisateurs/{id}")
    public Utilisateur update(@PathVariable Long id, @RequestBody UtilisateurDemande d) {
        return service.update(id, d);
    }

    @DeleteMapping("/utilisateurs/{id}")
    public void delete(@PathVariable Long id) { service.delete(id); }
}
