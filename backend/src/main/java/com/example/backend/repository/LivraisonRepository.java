package com.example.backend.repository;

import com.example.backend.entity.Livraison;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LivraisonRepository extends JpaRepository<Livraison, Long> {
    Optional<Livraison> findByCommandeId(Long commandeId);
}
