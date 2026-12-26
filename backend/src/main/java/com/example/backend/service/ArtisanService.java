package com.example.backend.service;

import com.example.backend.entity.Artisan;
import com.example.backend.repository.ArtisanRepository;
import com.example.backend.repository.ProduitRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ArtisanService {
    private final ArtisanRepository repo;
    private final ProduitRepository produitRepo;

    public ArtisanService(ArtisanRepository repo, ProduitRepository produitRepo) {
        this.repo = repo;
        this.produitRepo = produitRepo;
    }

    public List<Artisan> findAll() { return repo.findAll(); }

    public Artisan findById(Long id) {
        return repo.findById(id).orElseThrow(
            () -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    public Artisan create(Artisan a) { return repo.save(a); }

    public Artisan update(Long id, Artisan data) {
        Artisan a = findById(id);
        a.setNom(data.getNom());
        a.setEmail(data.getEmail());
        a.setTelephone(data.getTelephone());
        a.setVille(data.getVille());
        return repo.save(a);
    }

    public void delete(Long id) {
        Artisan artisan = findById(id);
        if (produitRepo.existsByArtisanId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "Cet artisan possède encore des articles. Modifiez ou supprimez ces articles avant l’artisan.");
        }
        repo.delete(artisan);
    }
}