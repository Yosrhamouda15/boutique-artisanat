package com.example.backend.config;

import com.example.backend.dto.UtilisateurDemande;
import com.example.backend.entity.Role;
import com.example.backend.repository.UtilisateurRepository;
import com.example.backend.service.UtilisateurService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

// cree les comptes admin et livreur de demonstration
@Component
public class AdminInitial implements CommandLineRunner {
    private final UtilisateurService service;
    private final UtilisateurRepository repo;

    public AdminInitial(UtilisateurService service, UtilisateurRepository repo) {
        this.service = service;
        this.repo = repo;
    }

    @Override
    public void run(String... args) {
        renommerAncienAdmin();
        creerSiAbsent("Admin", "admin@admin.com", "admin123", null, null, Role.ADMIN);
        creerSiAbsent("Livreur", "livreur@boutique.tn", "livreur123", "20000000", "Tunis", Role.LIVREUR);
    }

    // l'ancien compte admin@boutique.tn prend le nouveau domaine des administrateurs
    private void renommerAncienAdmin() {
        repo.findByEmail("admin@boutique.tn")
            .filter(u -> u.getRole() == Role.ADMIN && repo.findByEmail("admin@admin.com").isEmpty())
            .ifPresent(u -> {
                u.setEmail("admin@admin.com");
                repo.save(u);
            });
    }

    private void creerSiAbsent(String nom, String email, String mdp, String telephone, String ville, Role role) {
        if (service.findAll().stream().noneMatch(u -> u.getRole() == role)) {
            service.create(new UtilisateurDemande(nom, email, mdp, null, telephone, ville, role, null), role);
        }
    }
}
