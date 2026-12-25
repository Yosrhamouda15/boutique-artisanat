package com.example.backend.controller;

import com.example.backend.entity.Produit;
import com.example.backend.service.ProduitService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/produits")
@CrossOrigin(origins = "http://localhost:5173")
public class ProduitController {
    private final ProduitService service;

    public ProduitController(ProduitService service) { this.service = service; }

    @GetMapping
    public List<Produit> all() { return service.findAll(); }

    @GetMapping("/{id}")
    public Produit one(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public Produit create(@Valid @RequestBody Produit p) { return service.create(p); }

    @PutMapping("/{id}")
    public Produit update(@PathVariable Long id, @Valid @RequestBody Produit p) {
        return service.update(id, p);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { service.delete(id); }
}