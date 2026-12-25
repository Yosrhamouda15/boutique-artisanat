package com.example.backend.service;

import com.example.backend.entity.*;
import com.example.backend.repository.AvisRepository;
import com.example.backend.repository.CommandeRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AvisService {
    private final AvisRepository repo;
    private final CommandeRepository commandes;
    private final ClientService clients;
    private final ProduitService produits;

    public AvisService(AvisRepository repo, CommandeRepository commandes,
                       ClientService clients, ProduitService produits) {
        this.repo = repo;
        this.commandes = commandes;
        this.clients = clients;
        this.produits = produits;
    }

    public List<Avis> findAll() { return repo.findAll(); }

    public List<Avis> findByProduit(Long produitId) {
        produits.findById(produitId);
        return repo.findByProduitId(produitId);
    }

    public Avis findById(Long id) {
        return repo.findById(id).orElseThrow(
            () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Avis introuvable"));
    }

    public Avis create(Avis data) {
        Client c = clients.findById(data.getClient().getId());
        Produit p = produits.findById(data.getProduit().getId());
        if (!commandes.existsByClientIdAndLignesProduitIdAndStatutNot(
                c.getId(), p.getId(), StatutCommande.ANNULEE)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Le client n'a pas commande ce produit");
        }
        if (repo.existsByClientIdAndProduitId(c.getId(), p.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Avis deja donne");
        }
        Avis a = new Avis();
        a.setClient(c);
        a.setProduit(p);
        a.setNote(data.getNote());
        a.setCommentaire(data.getCommentaire());
        return repo.save(a);
    }

    // seuls la note et le commentaire sont modifiables
    public Avis update(Long id, Avis data) {
        Avis a = findById(id);
        a.setNote(data.getNote());
        a.setCommentaire(data.getCommentaire());
        return repo.save(a);
    }

    public void delete(Long id) { repo.delete(findById(id)); }
}
