package com.example.backend.controller;

import com.example.backend.entity.Commande;
import com.example.backend.entity.StatutCommande;
import com.example.backend.service.CommandeService;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class CommandeController {
    private final CommandeService service;

    public CommandeController(CommandeService service) { this.service = service; }

    @PostMapping("/clients/{clientId}/commandes")
    public Commande passer(@PathVariable Long clientId) {
        return service.passerCommande(clientId);
    }

    @GetMapping("/clients/{clientId}/commandes")
    public List<Commande> duClient(@PathVariable Long clientId) {
        return service.findByClient(clientId);
    }

    @GetMapping("/commandes")
    public List<Commande> all() { return service.findAll(); }

    @GetMapping("/commandes/{id}")
    public Commande one(@PathVariable Long id) { return service.findById(id); }

    @PutMapping("/commandes/{id}/statut")
    public Commande statut(@PathVariable Long id, @RequestParam StatutCommande valeur) {
        return service.changerStatut(id, valeur);
    }

    @DeleteMapping("/commandes/{id}")
    public void delete(@PathVariable Long id) { service.delete(id); }
}
