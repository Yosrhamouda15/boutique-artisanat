package com.example.backend.service;

import com.example.backend.dto.UtilisateurDemande;
import com.example.backend.entity.Artisan;
import com.example.backend.entity.Client;
import com.example.backend.entity.Role;
import com.example.backend.entity.Utilisateur;
import com.example.backend.repository.ArtisanRepository;
import com.example.backend.repository.ClientRepository;
import com.example.backend.repository.UtilisateurRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UtilisateurService {
    private final UtilisateurRepository repo;
    private final ClientRepository clients;

    private final ArtisanRepository artisans;

    public UtilisateurService(UtilisateurRepository repo, ClientRepository clients,
                              ArtisanRepository artisans) {
        this.artisans = artisans;
        this.repo = repo;
        this.clients = clients;
    }

    public List<Utilisateur> findAll() { return repo.findAll(); }

    public Utilisateur findById(Long id) {
        return repo.findById(id).orElseThrow(
            () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
    }

    @Transactional
    public Utilisateur create(UtilisateurDemande d, Role role) {
        verifierChamps(d);
        verifierMotDePasse(d.motDePasse());
        verifierRole(d, role);
        if (repo.findByEmail(d.email()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email deja utilise");
        }
        Utilisateur u = new Utilisateur();
        u.setNom(d.nom());
        u.setEmail(d.email());
        u.setMotDePasse(MotDePasse.hacher(d.motDePasse()));
        u.setRole(role);
        u.setTelephone(d.telephone());
        u.setVille(d.ville());
        lierFiche(u, d);
        return repo.save(u);
    }

    @Transactional
    public Utilisateur update(Long id, UtilisateurDemande d) {
        Utilisateur u = findById(id);
        verifierChamps(d);
        repo.findByEmail(d.email()).filter(autre -> !autre.getId().equals(id)).ifPresent(autre -> {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email deja utilise");
        });
        Role role = d.role() != null ? d.role() : u.getRole();
        verifierRole(d, role);
        u.setNom(d.nom());
        u.setEmail(d.email());
        u.setTelephone(d.telephone());
        u.setVille(d.ville());
        u.setRole(role);
        if (role != Role.CLIENT) u.setClient(null);
        if (role != Role.ARTISAN) u.setArtisan(null);
        lierFiche(u, d);
        if (d.motDePasse() != null && !d.motDePasse().isBlank()) {
            verifierMotDePasse(d.motDePasse());
            u.setMotDePasse(MotDePasse.hacher(d.motDePasse()));
        }
        return u;
    }

    public void delete(Long id) { repo.delete(findById(id)); }

    public Utilisateur connexion(UtilisateurDemande d) {
        return repo.findByEmail(d.email())
            .filter(u -> d.motDePasse() != null && MotDePasse.verifier(d.motDePasse(), u.getMotDePasse()))
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Email ou mot de passe incorrect"));
    }

    private void lierFiche(Utilisateur u, UtilisateurDemande d) {
        if (u.getRole() == Role.CLIENT && u.getClient() == null) {
            u.setClient(trouverOuCreerClient(d));
        }
        if (u.getRole() == Role.ARTISAN && u.getArtisan() == null) {
            u.setArtisan(trouverOuCreerArtisan(d));
        }
    }

    private Artisan trouverOuCreerArtisan(UtilisateurDemande d) {
        return artisans.findAll().stream()
            .filter(a -> d.email().equalsIgnoreCase(a.getEmail()))
            .findFirst()
            .orElseGet(() -> {
                Artisan a = new Artisan();
                a.setNom(d.nom());
                a.setEmail(d.email());
                a.setTelephone(d.telephone());
                a.setVille(d.ville());
                return artisans.save(a);
            });
    }

    // un compte client est lie a une fiche Client (panier, commandes, avis)
    private Client trouverOuCreerClient(UtilisateurDemande d) {
        return clients.findAll().stream()
            .filter(c -> c.getEmail().equalsIgnoreCase(d.email()))
            .findFirst()
            .orElseGet(() -> {
                Client c = new Client();
                c.setNom(d.nom());
                c.setEmail(d.email());
                c.setAdresse(d.adresse());
                c.setTelephone(d.telephone());
                return clients.save(c);
            });
    }

    private void verifierChamps(UtilisateurDemande d) {
        if (d.nom() == null || d.nom().isBlank() || d.email() == null || !d.email().contains("@")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nom et email valides obligatoires");
        }
    }

    // chaque role a son domaine d'email et ses informations obligatoires
    private void verifierRole(UtilisateurDemande d, Role role) {
        String domaine = switch (role) {
            case CLIENT -> "@gmail.com";
            case ADMIN -> "@admin.com";
            case LIVREUR -> "@boutique.tn";
            case ARTISAN -> "@artisan.tn";
        };
        if (!d.email().toLowerCase().endsWith(domaine)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'email doit se terminer par " + domaine);
        }
        if (role != Role.ADMIN && (d.telephone() == null || !d.telephone().matches("\\d{8}"))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Telephone : 8 chiffres obligatoires");
        }
        if ((role == Role.LIVREUR || role == Role.ARTISAN) && (d.ville() == null || d.ville().isBlank())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ville obligatoire");
        }
        if (role == Role.CLIENT && (d.adresse() == null || d.adresse().trim().length() < 3)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Adresse obligatoire pour un client");
        }
    }

    private void verifierMotDePasse(String mdp) {
        if (mdp == null || mdp.length() < 6 || !mdp.matches(".*[A-Za-z].*") || !mdp.matches(".*\\d.*")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Mot de passe : 6 caracteres minimum, avec une lettre et un chiffre");
        }
    }
}
