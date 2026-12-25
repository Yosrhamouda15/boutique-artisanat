package com.example.backend.service;

import com.example.backend.entity.LignePanier;
import com.example.backend.entity.Produit;
import com.example.backend.repository.LignePanierRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PanierService {
    private final LignePanierRepository repo;
    private final ClientService clients;
    private final ProduitService produits;

    public PanierService(LignePanierRepository repo, ClientService clients, ProduitService produits) {
        this.repo = repo;
        this.clients = clients;
        this.produits = produits;
    }

    public List<LignePanier> findByClient(Long clientId) {
        clients.findById(clientId);
        return repo.findByClientId(clientId);
    }

    public LignePanier add(Long clientId, LignePanier demande) {
        Produit p = produits.findById(demande.getProduit().getId());
        LignePanier ligne = repo.findByClientIdAndProduitId(clientId, p.getId())
            .orElseGet(() -> {
                LignePanier nouvelle = new LignePanier();
                nouvelle.setClient(clients.findById(clientId));
                nouvelle.setProduit(p);
                nouvelle.setQuantite(0);
                return nouvelle;
            });
        int quantite = ligne.getQuantite() + demande.getQuantite();
        verifierStock(p, quantite);
        ligne.setQuantite(quantite);
        return repo.save(ligne);
    }

    public LignePanier update(Long clientId, Long ligneId, int quantite) {
        LignePanier ligne = findLigne(clientId, ligneId);
        if (quantite < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quantite invalide");
        }
        verifierStock(ligne.getProduit(), quantite);
        ligne.setQuantite(quantite);
        return repo.save(ligne);
    }

    public void delete(Long clientId, Long ligneId) {
        repo.delete(findLigne(clientId, ligneId));
    }

    private LignePanier findLigne(Long clientId, Long ligneId) {
        return repo.findById(ligneId)
            .filter(l -> l.getClient().getId().equals(clientId))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private void verifierStock(Produit p, int quantite) {
        if (quantite > p.getStock()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Stock insuffisant");
        }
    }
}