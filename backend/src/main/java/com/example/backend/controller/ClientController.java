package com.example.backend.controller;

import com.example.backend.entity.Client;
import com.example.backend.service.ClientService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/clients")
@CrossOrigin(origins = "http://localhost:5173")
public class ClientController {
    private final ClientService service;

    public ClientController(ClientService service) { this.service = service; }

    @GetMapping
    public List<Client> all() { return service.findAll(); }

    @GetMapping("/{id}")
    public Client one(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public Client create(@Valid @RequestBody Client c) { return service.create(c); }

    @PutMapping("/{id}")
    public Client update(@PathVariable Long id, @Valid @RequestBody Client c) {
        return service.update(id, c);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { service.delete(id); }
}