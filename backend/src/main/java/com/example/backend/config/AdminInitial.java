package com.example.backend.config;

import com.example.backend.dto.UtilisateurDemande;
import com.example.backend.entity.Role;
import com.example.backend.repository.UtilisateurRepository;
import com.example.backend.service.UtilisateurService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.example.backend.entity.Categorie;
import com.example.backend.repository.CategorieRepository;

// cree les comptes admin et livreur de demonstration
@Component
public class AdminInitial implements CommandLineRunner {
    private final UtilisateurService service;
    private final UtilisateurRepository repo;
    private final CategorieRepository categories;

    public AdminInitial(UtilisateurService service, UtilisateurRepository repo,
                        CategorieRepository categories) {
        this.service = service;
        this.repo = repo;
        this.categories = categories;
    }

    @Override
    public void run(String... args) {
        renommerAncienAdmin();
        creerSiAbsent("Admin", "admin@admin.com", "admin123", null, null, Role.ADMIN);
        creerSiAbsent("Livreur", "livreur@boutique.tn", "livreur123", "20000000", "Tunis", Role.LIVREUR);
        initialiserCategoriesArtisanales();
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

    private void initialiserCategoriesArtisanales() {
        creerCategorieSiAbsente("Poterie & céramique", "Objets façonnés en argile, jarres, vases et céramiques peintes.");
        creerCategorieSiAbsente("Tapis & textiles", "Tapis de Kairouan, kilims, tissus et broderies tunisiennes.");
        creerCategorieSiAbsente("Vannerie & alfa", "Couffins, paniers, nattes et objets tressés à la main.");
        creerCategorieSiAbsente("Bijouterie", "Bijoux traditionnels, khomsa, argent et pièces artisanales.");
        creerCategorieSiAbsente("Broderie & couture", "Fès, broderies, vêtements traditionnels et accessoires cousus.");
        creerCategorieSiAbsente("Cuivre & métaux", "Plateaux, lanternes, ustensiles et objets en cuivre ou métal travaillé.");
        creerCategorieSiAbsente("Bois & marqueterie", "Objets sculptés, marqueterie, décorations et mobilier artisanal.");
        creerCategorieSiAbsente("Verre & mosaïque", "Mosaïques, objets décoratifs et créations en verre.");
        creerCategorieSiAbsente("Cosmétiques naturels", "Savons, huiles, parfums naturels et soins inspirés du patrimoine.");
        creerCategorieSiAbsente("Arts décoratifs", "Créations tunisiennes uniques, peintures, calligraphie et décorations.");
    }

    private void creerCategorieSiAbsente(String nom, String description) {
        if (categories.findAll().stream().noneMatch(c -> c.getNom().equalsIgnoreCase(nom))) {
            Categorie c = new Categorie();
            c.setNom(nom);
            c.setDescription(description);
            categories.save(c);
        }
    }
}
