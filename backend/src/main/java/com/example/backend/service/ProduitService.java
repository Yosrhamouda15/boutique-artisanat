package com.example.backend.service;

import com.example.backend.entity.Produit;
import com.example.backend.repository.ProduitRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProduitService {
    private final ProduitRepository repo;
    private final CategorieService categories;
    private final ArtisanService artisans;

    public ProduitService(ProduitRepository repo, CategorieService categories, ArtisanService artisans) {
        this.repo = repo;
        this.categories = categories;
        this.artisans = artisans;
    }

    public List<Produit> findAll() { return repo.findAll(); }

    public Produit findById(Long id) {
        return repo.findById(id).orElseThrow(
            () -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    public Produit create(Produit p) {
        verifierReferences(p);
        p.setCategorie(categories.findById(p.getCategorie().getId()));
        p.setArtisan(artisans.findById(p.getArtisan().getId()));
        return repo.save(p);
    }

    public Produit update(Long id, Produit data) {
        verifierReferences(data);
        Produit p = findById(id);
        p.setNom(data.getNom());
        p.setDescription(data.getDescription());
        p.setPrix(data.getPrix());
        p.setStock(data.getStock());
        p.setImageUrl(data.getImageUrl());
        p.setCategorie(categories.findById(data.getCategorie().getId()));
        p.setArtisan(artisans.findById(data.getArtisan().getId()));
        return repo.save(p);
    }

    public void delete(Long id) { repo.delete(findById(id)); }

    private void verifierReferences(Produit p) {
        if (p.getCategorie() == null || p.getCategorie().getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Categorie obligatoire");
        }
        if (p.getArtisan() == null || p.getArtisan().getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Artisan obligatoire");
        }
    }
}