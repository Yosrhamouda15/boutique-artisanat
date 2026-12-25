package com.example.backend.repository;

import com.example.backend.entity.LignePanier;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LignePanierRepository extends JpaRepository<LignePanier, Long> {
    List<LignePanier> findByClientId(Long clientId);
    Optional<LignePanier> findByClientIdAndProduitId(Long clientId, Long produitId);
}