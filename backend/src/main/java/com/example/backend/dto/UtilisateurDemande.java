package com.example.backend.dto;

import com.example.backend.entity.Role;

public record UtilisateurDemande(String nom, String email, String motDePasse, String adresse,
                                 String telephone, String ville, Role role, String code) {
}
