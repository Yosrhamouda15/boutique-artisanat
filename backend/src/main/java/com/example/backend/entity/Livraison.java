package com.example.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
public class Livraison {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @OneToOne(optional = false)
    @JoinColumn(unique = true)
    private Commande commande;
    private String adresse;
    private String transporteur;
    private String numeroSuivi;
    @Enumerated(EnumType.STRING)
    private StatutLivraison statut = StatutLivraison.PREPARATION;
    private LocalDate dateExpedition;
    private LocalDate dateLivraison;

    public Long getId() { return id; }
    public Commande getCommande() { return commande; }
    public void setCommande(Commande commande) { this.commande = commande; }
    public String getAdresse() { return adresse; }
    public void setAdresse(String adresse) { this.adresse = adresse; }
    public String getTransporteur() { return transporteur; }
    public void setTransporteur(String transporteur) { this.transporteur = transporteur; }
    public String getNumeroSuivi() { return numeroSuivi; }
    public void setNumeroSuivi(String numeroSuivi) { this.numeroSuivi = numeroSuivi; }
    public StatutLivraison getStatut() { return statut; }
    public void setStatut(StatutLivraison statut) { this.statut = statut; }
    public LocalDate getDateExpedition() { return dateExpedition; }
    public void setDateExpedition(LocalDate dateExpedition) { this.dateExpedition = dateExpedition; }
    public LocalDate getDateLivraison() { return dateLivraison; }
    public void setDateLivraison(LocalDate dateLivraison) { this.dateLivraison = dateLivraison; }
}
