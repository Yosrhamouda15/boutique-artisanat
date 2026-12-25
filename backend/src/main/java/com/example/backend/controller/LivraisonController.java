package com.example.backend.controller;

import com.example.backend.entity.Livraison;
import com.example.backend.entity.StatutLivraison;
import com.example.backend.service.LivraisonService;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class LivraisonController {
    private final LivraisonService service;

    public LivraisonController(LivraisonService service) { this.service = service; }

    @PostMapping("/commandes/{commandeId}/livraison")
    public Livraison create(@PathVariable Long commandeId, @RequestBody Livraison l) {
        return service.create(commandeId, l);
    }

    @GetMapping("/commandes/{commandeId}/livraison")
    public Livraison deLaCommande(@PathVariable Long commandeId) {
        return service.findByCommande(commandeId);
    }

    @GetMapping("/livraisons")
    public List<Livraison> all() { return service.findAll(); }

    @GetMapping("/livraisons/{id}")
    public Livraison one(@PathVariable Long id) { return service.findById(id); }

    @PutMapping("/livraisons/{id}")
    public Livraison update(@PathVariable Long id, @RequestBody Livraison l) {
        return service.update(id, l);
    }

    @PutMapping("/livraisons/{id}/statut")
    public Livraison statut(@PathVariable Long id, @RequestParam StatutLivraison valeur) {
        return service.changerStatut(id, valeur);
    }

    @DeleteMapping("/livraisons/{id}")
    public void delete(@PathVariable Long id) { service.delete(id); }
}
