# Guide d’installation — Maison de l’Artisan

Ce guide permet d’exécuter le projet sur un autre ordinateur sous Windows.

## 1. Logiciels requis

Installer les logiciels suivants :

- Java JDK 17 ou supérieur
- Node.js 20.19 ou supérieur
- XAMPP avec MySQL/MariaDB
- Git

Vérifier les installations :

```powershell
java -version
node --version
npm --version
git --version
```

## 2. Récupérer le projet

```powershell
git clone https://github.com/Yosrhamouda15/boutique-artisanat.git
cd boutique-artisanat
```

## 3. Configurer MySQL avec XAMPP

1. Ouvrir le panneau de contrôle XAMPP.
2. Démarrer `Apache` uniquement si nécessaire.
3. Démarrer `MySQL`.
4. Vérifier que MySQL utilise le port `3306`.
5. Vérifier les identifiants :
   - Utilisateur : `root`
   - Mot de passe : vide

La base `artisanat` est créée automatiquement au démarrage du backend.

Si MySQL utilise un autre port ou mot de passe, modifier :

`backend/src/main/resources/application.properties`

Exemple :

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/artisanat?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=
server.port=8081
```

### Importer la base de données

Le fichier SQL est disponible dans :

`database/artisanat.sql`

Depuis phpMyAdmin :

1. Ouvrir `http://localhost/phpmyadmin`.
2. Cliquer sur **Nouvelle base de données**.
3. Nommer la base `artisanat`.
4. Sélectionner la base créée.
5. Cliquer sur **Importer**.
6. Sélectionner `database/artisanat.sql`.
7. Cliquer sur **Importer**.

Ou depuis PowerShell avec XAMPP :

```powershell
& 'C:\xampp\mysql\bin\mysql.exe' -h 127.0.0.1 -P 3306 -u root -e "CREATE DATABASE IF NOT EXISTS artisanat CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
Get-Content database\artisanat.sql -Raw | & 'C:\xampp\mysql\bin\mysql.exe' -h 127.0.0.1 -P 3306 -u root artisanat
```

### Taille maximale des images

Dans `C:\xampp\mysql\bin\my.ini`, sous `[mysqld]`, ajouter ou modifier :

```ini
max_allowed_packet=64M
```

Puis redémarrer MySQL depuis XAMPP.

## 4. Démarrer le backend

Ouvrir un premier terminal PowerShell :

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Attendre l’affichage :

```text
Started BackendApplication
Tomcat started on port 8081
```

Le backend est disponible à l’adresse :

```text
http://localhost:8081
```

## 5. Démarrer le frontend

Ouvrir un deuxième terminal PowerShell :

```powershell
cd frontend
npm install
npm run dev
```

Le frontend est disponible à l’adresse :

```text
http://localhost:5173
```

## 6. Comptes de démonstration

### Administrateur

- Email : `admin@admin.com`
- Mot de passe : `admin123`

### Livreur

- Email : `livreur@boutique.tn`
- Mot de passe : `livreur123`

## 7. Règles de création des utilisateurs

- Client : email se terminant par `@gmail.com`, téléphone de 8 chiffres et adresse.
- Admin : email se terminant par `@admin.com` et code équipe `EQUIPE2026`.
- Livreur : email se terminant par `@boutique.tn`, téléphone, ville et code équipe `EQUIPE2026`.
- Artisan : email se terminant par `@artisan.tn`, téléphone, ville et code équipe `EQUIPE2026`.
- Mot de passe : minimum 6 caractères, avec une lettre et un chiffre.

## 8. Commandes utiles

Compiler le frontend :

```powershell
cd frontend
npm run build
```

Tester le backend :

```powershell
cd backend
.\mvnw.cmd test
```

## 9. Résolution des problèmes

### Port 8081 déjà utilisé

Le backend peut être configuré sur un autre port dans :

`backend/src/main/resources/application.properties`

Il faudra ensuite modifier l’URL frontend dans :

`frontend/src/api.js`

### Port 3306 déjà utilisé

Modifier le port MySQL dans XAMPP et dans `application.properties`.

### Base inaccessible

Vérifier que MySQL est démarré dans XAMPP et que les identifiants correspondents à la configuration du projet.

### Frontend inaccessible

Vérifier que Vite est toujours actif dans le terminal frontend.
