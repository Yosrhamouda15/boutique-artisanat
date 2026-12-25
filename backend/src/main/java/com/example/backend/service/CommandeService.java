package com.example.backend.service;

import com.example.backend.entity.*;
import com.example.backend.repository.CommandeRepository;
import com.example.backend.repository.LignePanierRepository;
import com.example.backend.repository.LivraisonRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CommandeService {
    private final CommandeRepository repo;
    private final LignePanierRepository panier;
    private final ClientService clients;
    private final LivraisonRepository livraisons;

    public CommandeService(CommandeRepository repo, LignePanierRepository panier, ClientService clients,
                           LivraisonRepository livraisons) {
        this.repo = repo;
        this.panier = panier;
        this.clients = clients;
        this.livraisons = livraisons;
    }

    public List<Commande> findAll() { return repo.findAll(); }

    public List<Commande> findByClient(Long clientId) {
        clients.findById(clientId);
        return repo.findByClientId(clientId);
    }

    public Commande findById(Long id) {
        return repo.findById(id).orElseThrow(
            () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commande introuvable"));
    }

    @Transactional
    public Commande passerCommande(Long clientId) {
        Client client = clients.findById(clientId);
        List<LignePanier> articles = panier.findByClientId(clientId);
        if (articles.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Panier vide");
        }

        Commande commande = new Commande();
        commande.setClient(client);
        BigDecimal total = BigDecimal.ZERO;

        for (LignePanier article : articles) {
            Produit p = article.getProduit();
            if (article.getQuantite() > p.getStock()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Stock insuffisant pour " + p.getNom());
            }
            p.setStock(p.getStock() - article.getQuantite());

            LigneCommande ligne = new LigneCommande();
            ligne.setCommande(commande);
            ligne.setProduit(p);
            ligne.setQuantite(article.getQuantite());
            ligne.setPrixUnitaire(p.getPrix());
            commande.getLignes().add(ligne);

            total = total.add(p.getPrix().multiply(BigDecimal.valueOf(article.getQuantite())));
        }

        commande.setTotal(total);
        panier.deleteAll(articles);
        return repo.save(commande);
    }

    @Transactional
    public Commande changerStatut(Long id, StatutCommande statut) {
        Commande c = findById(id);
        if (c.getStatut() == StatutCommande.ANNULEE || c.getStatut() == StatutCommande.LIVREE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Commande terminee, statut non modifiable");
        }
        if (statut == StatutCommande.ANNULEE) {
            remettreEnStock(c);
        }
        c.setStatut(statut);
        return c;
    }

    @Transactional
    public void delete(Long id) {
        Commande c = findById(id);
        if (c.getStatut() != StatutCommande.ANNULEE && c.getStatut() != StatutCommande.LIVREE) {
            remettreEnStock(c);
        }
        livraisons.findByCommandeId(id).ifPresent(livraisons::delete);
        repo.delete(c);
    }

    private void remettreEnStock(Commande c) {
        for (LigneCommande l : c.getLignes()) {
            Produit p = l.getProduit();
            p.setStock(p.getStock() + l.getQuantite());
        }
    }
}
