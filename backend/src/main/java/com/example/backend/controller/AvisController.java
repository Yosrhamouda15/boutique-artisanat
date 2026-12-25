package com.example.backend.controller;

import com.example.backend.entity.Avis;
import com.example.backend.service.AvisService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class AvisController {
    private final AvisService service;

    public AvisController(AvisService service) { this.service = service; }

    @GetMapping("/avis")
    public List<Avis> all() { return service.findAll(); }

    @GetMapping("/avis/{id}")
    public Avis one(@PathVariable Long id) { return service.findById(id); }

    @GetMapping("/produits/{produitId}/avis")
    public List<Avis> duProduit(@PathVariable Long produitId) {
        return service.findByProduit(produitId);
    }

    @PostMapping("/avis")
    public Avis create(@Valid @RequestBody Avis a) { return service.create(a); }

    @PutMapping("/avis/{id}")
    public Avis update(@PathVariable Long id, @Valid @RequestBody Avis a) {
        return service.update(id, a);
    }

    @DeleteMapping("/avis/{id}")
    public void delete(@PathVariable Long id) { service.delete(id); }
}
