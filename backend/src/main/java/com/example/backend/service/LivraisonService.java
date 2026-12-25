package com.example.backend.service;

import com.example.backend.entity.*;
import com.example.backend.repository.LivraisonRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LivraisonService {
    private final LivraisonRepository repo;
    private final CommandeService commandes;

    public LivraisonService(LivraisonRepository repo, CommandeService commandes) {
        this.repo = repo;
        this.commandes = commandes;
    }

    public List<Livraison> findAll() { return repo.findAll(); }

    public Livraison findById(Long id) {
        return repo.findById(id).orElseThrow(
            () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Livraison introuvable"));
    }

    public Livraison findByCommande(Long commandeId) {
        return repo.findByCommandeId(commandeId).orElseThrow(
            () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Livraison introuvable"));
    }

    @Transactional
    public Livraison create(Long commandeId, Livraison data) {
        Commande c = commandes.findById(commandeId);
        if (c.getStatut() == StatutCommande.ANNULEE || c.getStatut() == StatutCommande.LIVREE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Commande terminee");
        }
        if (repo.findByCommandeId(commandeId).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Livraison deja creee");
        }
        Livraison l = new Livraison();
        l.setCommande(c);
        l.setAdresse(data.getAdresse() != null ? data.getAdresse() : c.getClient().getAdresse());
        l.setTransporteur(data.getTransporteur());
        l.setNumeroSuivi(data.getNumeroSuivi());
        return repo.save(l);
    }

    @Transactional
    public Livraison update(Long id, Livraison data) {
        Livraison l = findById(id);
        l.setAdresse(data.getAdresse());
        l.setTransporteur(data.getTransporteur());
        l.setNumeroSuivi(data.getNumeroSuivi());
        return l;
    }

    @Transactional
    public Livraison changerStatut(Long id, StatutLivraison statut) {
        Livraison l = findById(id);
        Commande c = l.getCommande();
        if (c.getStatut() == StatutCommande.ANNULEE || statut.ordinal() <= l.getStatut().ordinal()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Changement de statut impossible");
        }
        if (l.getDateExpedition() == null) {
            l.setDateExpedition(LocalDate.now());
        }
        if (statut == StatutLivraison.LIVREE) {
            l.setDateLivraison(LocalDate.now());
            c.setStatut(StatutCommande.LIVREE);
        } else {
            c.setStatut(StatutCommande.EXPEDIEE);
        }
        l.setStatut(statut);
        return l;
    }

    public void delete(Long id) { repo.delete(findById(id)); }
}
