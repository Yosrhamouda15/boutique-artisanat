package com.example.backend.controller;

import com.example.backend.entity.LignePanier;
import com.example.backend.service.PanierService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/clients/{clientId}/panier")
@CrossOrigin(origins = "http://localhost:5173")
public class PanierController {
    private final PanierService service;

    public PanierController(PanierService service) { this.service = service; }

    @GetMapping
    public List<LignePanier> all(@PathVariable Long clientId) {
        return service.findByClient(clientId);
    }

    @PostMapping
    public LignePanier add(@PathVariable Long clientId, @Valid @RequestBody LignePanier ligne) {
        return service.add(clientId, ligne);
    }

    @PutMapping("/{ligneId}")
    public LignePanier update(@PathVariable Long clientId, @PathVariable Long ligneId,
                              @RequestParam int quantite) {
        return service.update(clientId, ligneId, quantite);
    }

    @DeleteMapping("/{ligneId}")
    public void delete(@PathVariable Long clientId, @PathVariable Long ligneId) {
        service.delete(clientId, ligneId);
    }
}