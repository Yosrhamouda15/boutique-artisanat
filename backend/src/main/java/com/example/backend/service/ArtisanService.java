package com.example.backend.service;

import com.example.backend.entity.Artisan;
import com.example.backend.repository.ArtisanRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ArtisanService {
    private final ArtisanRepository repo;

    public ArtisanService(ArtisanRepository repo) { this.repo = repo; }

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

    public void delete(Long id) { repo.delete(findById(id)); }
}