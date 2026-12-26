# Rapport de révision — Maison de l’Artisan

Date : 26 décembre 2026

## 1. Objectif

Ce rapport présente l’audit, les corrections, les règles métier et les vérifications effectuées afin de préparer le projet au dépôt GitHub.

## 2. Architecture

- Frontend : React 19 + Vite
- Backend : Java 17 + Spring Boot 3.5
- Base de données : MariaDB/MySQL via XAMPP
- Port frontend : 5173
- Port backend : 8081
- Base : `artisanat`

## 3. Interfaces par rôle

### Administrateur

- Consulte les articles.
- Consulte les clients.
- Gère les catégories.
- Gère les artisans.
- Gère les utilisateurs.
- Consulte les commandes.
- Consulte les avis.

### Artisan

- Consulte uniquement ses articles.
- Ajoute, modifie ou supprime ses articles.
- Consulte ses ventes.
- Consulte ses avis.

### Client

- Consulte la boutique.
- Recherche et filtre les articles.
- Gère son panier.
- Passe une commande.
- Consulte ses commandes.
- Peut annuler une commande non expédiée.
- Peut laisser un avis sur un produit acheté.

### Livreur

- Consulte les livraisons.
- Crée une livraison pour une commande.
- Passe une livraison de préparation à en transit.
- Marque une livraison comme livrée.
- Modifie l’adresse de livraison.

## 4. Critères de création des utilisateurs

- Nom valide : entre 2 et 50 caractères.
- Email valide : format email reconnu.
- Email client : doit se terminer par `@gmail.com`.
- Email administrateur : doit se terminer par `@admin.com`.
- Email livreur : doit se terminer par `@boutique.tn`.
- Email artisan : doit se terminer par `@artisan.tn`.
- Téléphone : exactement 8 chiffres pour les rôles client, livreur et artisan.
- Ville : obligatoire pour les livreurs et artisans.
- Adresse : obligatoire pour les clients.
- Mot de passe : au moins 6 caractères, avec une lettre et un chiffre.
- Code équipe `EQUIPE2026` : obligatoire pour administrateur, livreur ou artisan.
- Deux utilisateurs ne peuvent pas avoir le même email.

## 5. Règles métier vérifiées

- Une commande est créée à partir du panier.
- Le stock diminue lors du passage de commande.
- Le stock est remis lors d’une annulation ou suppression appropriée.
- Une livraison est liée à une commande unique.
- La livraison fait passer la commande à EXPEDIEE puis LIVREE.
- Le rôle Livreur ne doit pas être converti accidentellement en Client.
- La modification de rôle enlève les anciennes fiches client/artisan qui ne correspondent plus au nouveau rôle.
- Les comptes hérités incomplets sont protégés côté interface.

## 6. Corrections effectuées

- Navigation redessinée avec interface responsive.
- Interface Utilisateurs corrigée et rendue stable.
- Champ Rôle remplacé par une liste explicite.
- Domaine email automatiquement synchronisé avec le rôle lors d’une modification.
- Bouton Modifier rendu actif pendant l’édition et accompagné de messages de validation.
- Barre de recherche, tableau et filtres uniformisés.
- Cartes de commandes et suivi de livraison redesignés.
- Protection contre les comptes artisan/client sans fiche liée.
- Validation des références Catégorie et Artisan lors de la création d’un article.
- Validation renforcée des utilisateurs côté backend.
- Domaines email stricts pour l’inscription publique.
- Mise à jour des ports dans la documentation et l’API frontend.

## 7. Résultats des tests

- Frontend : build de production réussi.
- Backend : tests Maven réussis.
- Backend : disponible sur `http://localhost:8081`.
- Frontend : disponible sur `http://localhost:5173`.
- Création des quatre rôles testée.
- Modification d’un rôle testée.
- Refus des mots de passe invalides testé.
- Refus des adresses invalides testé.
- Refus des téléphones invalides testé.
- Code équipe incorrect refusé.
- Domaine email invalide refusé.
- Parcours complet Panier → Commande → Livrée testé avec données temporaires nettoyées.

## 8. Commandes de lancement

### Backend

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

## 9. Comptes de démonstration

- Administrateur : `admin@admin.com` / `admin123`
- Livreur : `livreur@boutique.tn` / `livreur123`

## 10. Précaution avant remise

Le backend actuel ne possède pas de jeton d’authentification ni de filtrage obligatoire côté API. Les droits sont surtout appliqués dans l’interface. Pour une mise en production ou une évaluation exigeant la sécurité, il est recommandé d’ajouter Spring Security et des rôles vérifiés côté serveur sur chaque endpoint sensible.

## 11. État Git

- Dépôt distant configuré : `https://github.com/Yosrhamouda15/boutique-artisanat.git`
- Les dossiers `node_modules`, `dist` et `target` sont ignorés.
- Les fichiers locaux générés ont été supprimés.
- Le projet doit être vérifié une dernière fois avec `git status` avant le commit et le push.
