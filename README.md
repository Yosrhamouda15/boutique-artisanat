# Maison de l'Artisan : boutique en ligne d'artisanat

Projet JEE. Une coopérative d'artisans vend ses produits en ligne : les clients remplissent un panier, passent commande, suivent la livraison et laissent un avis.

## Technologies

- **Backend :** Java 17, Spring Boot, Spring Data JPA, MySQL
- **Frontend :** React, Vite
- **Tests de l'API :** Postman

## Modules

1. Produits et catégories
2. Artisans
3. Clients et panier
4. Commandes
5. Livraisons
6. Avis clients

## Lancement

### Prérequis

- JDK 17 ou plus récent
- MySQL démarré sur le port **3307**, utilisateur `root` sans mot de passe
- Node.js 20.19 ou plus récent

La base `artisanat` et ses tables sont créées automatiquement. Si votre MySQL utilise un autre port ou un mot de passe, modifiez `backend/src/main/resources/application.properties`.

### Récupérer le projet

```bash
git clone https://github.com/Yosrhamouda15/boutique-artisanat.git
cd boutique-artisanat
```

### Backend (http://localhost:8080)

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

### Frontend (http://localhost:5173)

Dans un deuxième terminal :

```powershell
cd frontend
npm install
npm run dev
```

## Tester avec Postman

URL de base : `http://localhost:8080/api`. Pour les corps, choisir **Body > raw > JSON**. Remplacer les identifiants (`1`) par ceux renvoyés par l'API.

### 1. Créer les données (dans cet ordre)

| Méthode | URL | Body |
|---|---|---|
| POST | `/categories` | `{"nom":"Poterie","description":"Objets en argile"}` |
| POST | `/artisans` | `{"nom":"Ali","email":"ali@test.tn","telephone":"22000000","ville":"Nabeul"}` |
| POST | `/produits` | `{"nom":"Vase","description":"Fait main","prix":25,"stock":10,"categorie":{"id":1},"artisan":{"id":1}}` |
| POST | `/clients` | `{"nom":"Sara","email":"sara@test.tn","adresse":"Tunis"}` |
| POST | `/clients/1/panier` | `{"produit":{"id":1},"quantite":2}` |
| POST | `/clients/1/commandes` | aucun |
| POST | `/commandes/1/livraison` | `{"transporteur":"Aramex","numeroSuivi":"TN001"}` |
| POST | `/avis` | `{"client":{"id":1},"produit":{"id":1},"note":5,"commentaire":"Très beau"}` |

### 2. Consulter (GET)

- `/categories`, `/categories/1`
- `/artisans`, `/artisans/1`
- `/produits`, `/produits/1`, `/produits/1/avis`
- `/clients`, `/clients/1`, `/clients/1/panier`, `/clients/1/commandes`
- `/commandes`, `/commandes/1`, `/commandes/1/livraison`
- `/livraisons`, `/livraisons/1`
- `/avis`, `/avis/1`

### 3. Modifier (PUT)

| URL | Body |
|---|---|
| `/categories/1` | `{"nom":"Céramique","description":"Objets décorés"}` |
| `/artisans/1` | `{"nom":"Ali","email":"ali@test.tn","telephone":"23000000","ville":"Tunis"}` |
| `/produits/1` | `{"nom":"Vase bleu","description":"Fait main","prix":30,"stock":8,"categorie":{"id":1},"artisan":{"id":1}}` |
| `/clients/1` | `{"nom":"Sara","email":"sara@test.tn","adresse":"Sousse"}` |
| `/clients/1/panier/{ligneId}?quantite=3` | aucun (le panier doit contenir un article) |
| `/commandes/1/statut?valeur=CONFIRMEE` | aucun |
| `/livraisons/1` | `{"adresse":"Sousse","transporteur":"Aramex","numeroSuivi":"TN002"}` |
| `/livraisons/1/statut?valeur=EN_COURS` puis `?valeur=LIVREE` | aucun |
| `/avis/1` | `{"client":{"id":1},"produit":{"id":1},"note":4,"commentaire":"Bon produit"}` |

### 4. Supprimer (DELETE), dans cet ordre

1. `/avis/1`
2. `/livraisons/1`
3. `/commandes/1`
4. `/clients/1/panier/{ligneId}` (si le panier contient un article)
5. `/clients/1`
6. `/produits/1`
7. `/categories/1`
8. `/artisans/1`

## Règles métier

- La commande est créée à partir du panier : le stock diminue et le panier est vidé.
- Annuler ou supprimer une commande non livrée remet les produits en stock.
- La livraison met à jour la commande (`EXPEDIEE`, puis `LIVREE`).
- Un client ne peut noter qu'un produit qu'il a commandé, une seule fois.
- Supprimer un élément encore utilisé renvoie une erreur `409`.
