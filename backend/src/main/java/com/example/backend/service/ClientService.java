package com.example.backend.service;

import com.example.backend.entity.Client;
import com.example.backend.repository.ClientRepository;
import com.example.backend.repository.LignePanierRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ClientService {
    private final ClientRepository repo;
    private final LignePanierRepository lignes;

    public ClientService(ClientRepository repo, LignePanierRepository lignes) {
        this.repo = repo;
        this.lignes = lignes;
    }

    public List<Client> findAll() { return repo.findAll(); }

    public Client findById(Long id) {
        return repo.findById(id).orElseThrow(
            () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Client introuvable"));
    }

    public Client create(Client c) { return repo.save(c); }

    public Client update(Long id, Client data) {
        Client c = findById(id);
        c.setNom(data.getNom());
        c.setEmail(data.getEmail());
        c.setAdresse(data.getAdresse());
        c.setTelephone(data.getTelephone());
        return repo.save(c);
    }

    @Transactional
    public void delete(Long id) {
        Client c = findById(id);
        lignes.deleteAll(lignes.findByClientId(id));
        repo.delete(c);
    }
}