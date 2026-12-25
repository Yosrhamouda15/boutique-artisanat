package com.example.backend.controller;

import com.example.backend.entity.Categorie;
import com.example.backend.service.CategorieService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "http://localhost:5173")
public class CategorieController {
    private final CategorieService service;

    public CategorieController(CategorieService service) { this.service = service; }

    @GetMapping
    public List<Categorie> all() { return service.findAll(); }

    @GetMapping("/{id}")
    public Categorie one(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public Categorie create(@Valid @RequestBody Categorie c) { return service.create(c); }

    @PutMapping("/{id}")
    public Categorie update(@PathVariable Long id, @Valid @RequestBody Categorie c) {
        return service.update(id, c);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { service.delete(id); }
}