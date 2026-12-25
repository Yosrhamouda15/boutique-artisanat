package com.example.backend.repository;

import com.example.backend.entity.Avis;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AvisRepository extends JpaRepository<Avis, Long> {
    List<Avis> findByProduitId(Long produitId);
    boolean existsByClientIdAndProduitId(Long clientId, Long produitId);
}
