package com.example.backend.repository;

import com.example.backend.entity.Commande;
import com.example.backend.entity.StatutCommande;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CommandeRepository extends JpaRepository<Commande, Long> {
    List<Commande> findByClientId(Long clientId);
    boolean existsByClientIdAndLignesProduitIdAndStatutNot(Long clientId, Long produitId, StatutCommande statut);
}
