package com.example.backend.controller;

import com.example.backend.entity.Artisan;
import com.example.backend.service.ArtisanService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/artisans")
@CrossOrigin(origins = "http://localhost:5173")
public class ArtisanController {
    private final ArtisanService service;

    public ArtisanController(ArtisanService service) { this.service = service; }

    @GetMapping
    public List<Artisan> all() { return service.findAll(); }

    @GetMapping("/{id}")
    public Artisan one(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public Artisan create(@Valid @RequestBody Artisan a) { return service.create(a); }

    @PutMapping("/{id}")
    public Artisan update(@PathVariable Long id, @Valid @RequestBody Artisan a) {
        return service.update(id, a);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { service.delete(id); }
}