package com.example.backend.service;

import com.example.backend.entity.Categorie;
import com.example.backend.repository.CategorieRepository;
import com.example.backend.repository.ProduitRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CategorieService {
    private final CategorieRepository repo;
    private final ProduitRepository produitRepository;

    public CategorieService(CategorieRepository repo, ProduitRepository produitRepository) {
        this.repo = repo;
        this.produitRepository = produitRepository;
    }

    public List<Categorie> findAll() { return repo.findAll(); }

    public Categorie findById(Long id) {
        return repo.findById(id).orElseThrow(
            () -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    public Categorie create(Categorie c) { return repo.save(c); }

    public Categorie update(Long id, Categorie data) {
        Categorie c = findById(id);
        c.setNom(data.getNom());
        c.setDescription(data.getDescription());
        return repo.save(c);
    }

    public void delete(Long id) {
        Categorie c = findById(id);
        if (produitRepository.existsByCategorieId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "Cette catégorie est utilisée par un ou plusieurs articles. Modifiez ou supprimez ces articles avant la catégorie.");
        }
        repo.delete(c);
    }
}