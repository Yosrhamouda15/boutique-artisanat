-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1:3307
-- Généré le : sam. 26 déc. 2026 à 14:02
-- Version du serveur : 10.4.32-MariaDB
-- Version de PHP : 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `artisanat`
--

-- --------------------------------------------------------

--
-- Structure de la table `artisan`
--

CREATE TABLE `artisan` (
  `id` bigint(20) NOT NULL,
  `email` varchar(255) NOT NULL,
  `nom` varchar(255) NOT NULL,
  `telephone` varchar(255) DEFAULT NULL,
  `ville` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `artisan`
--

INSERT INTO `artisan` (`id`, `email`, `nom`, `telephone`, `ville`) VALUES
(2, 'ali@example.com', 'Ali Ben Salah', '20000000', 'Nabeul');

-- --------------------------------------------------------

--
-- Structure de la table `avis`
--

CREATE TABLE `avis` (
  `id` bigint(20) NOT NULL,
  `commentaire` varchar(255) DEFAULT NULL,
  `date_avis` date DEFAULT NULL,
  `note` int(11) NOT NULL,
  `client_id` bigint(20) NOT NULL,
  `produit_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `avis`
--

INSERT INTO `avis` (`id`, `commentaire`, `date_avis`, `note`, `client_id`, `produit_id`) VALUES
(1, 'Très beau vase', '2026-12-25', 5, 1, 1);

-- --------------------------------------------------------

--
-- Structure de la table `categorie`
--

CREATE TABLE `categorie` (
  `id` bigint(20) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `nom` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `categorie`
--

INSERT INTO `categorie` (`id`, `description`, `nom`) VALUES
(2, 'Objets ', 'Poterie'),
(3, 'Objets en argile', 'Poterie'),
(4, 'objet2', 'jeba');

-- --------------------------------------------------------

--
-- Structure de la table `client`
--

CREATE TABLE `client` (
  `id` bigint(20) NOT NULL,
  `adresse` varchar(255) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `nom` varchar(255) NOT NULL,
  `telephone` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `client`
--

INSERT INTO `client` (`id`, `adresse`, `email`, `nom`, `telephone`) VALUES
(1, 'Tunis', 'sara@test.tn', 'Sara', NULL),
(2, 'jjjjjj', 'yosr.benhamouda@esprit.tn', 'yosr', NULL),
(3, 'kelibiaa', 'yosr@boutique.tn', 'yosr', NULL),
(4, 'kelibia', 'youssef@boutique.tn', 'youssef', NULL),
(5, 'kelibia', 'yosr@gmail.com', 'yosr', '52222222'),
(6, 'kelibia', 'yosr01@gmail.com', 'yosr', '78551555');

-- --------------------------------------------------------

--
-- Structure de la table `commande`
--

CREATE TABLE `commande` (
  `id` bigint(20) NOT NULL,
  `date_commande` datetime(6) DEFAULT NULL,
  `statut` enum('ANNULEE','CONFIRMEE','EN_ATTENTE','EXPEDIEE','LIVREE') DEFAULT NULL,
  `total` decimal(38,2) DEFAULT NULL,
  `client_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `commande`
--

INSERT INTO `commande` (`id`, `date_commande`, `statut`, `total`, `client_id`) VALUES
(1, '2026-12-25 20:29:32.000000', 'EXPEDIEE', 91.00, 1),
(2, '2026-12-26 03:35:26.000000', 'EN_ATTENTE', 50.00, 2);

-- --------------------------------------------------------

--
-- Structure de la table `compte`
--

CREATE TABLE `compte` (
  `id` bigint(20) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `mot_de_passe` varchar(255) DEFAULT NULL,
  `nom` varchar(255) DEFAULT NULL,
  `role` varchar(20) DEFAULT NULL,
  `artisan_id` bigint(20) DEFAULT NULL,
  `client_id` bigint(20) DEFAULT NULL,
  `telephone` varchar(255) DEFAULT NULL,
  `ville` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `compte`
--

INSERT INTO `compte` (`id`, `email`, `mot_de_passe`, `nom`, `role`, `artisan_id`, `client_id`, `telephone`, `ville`) VALUES
(1, 'admin@admin.com', 'tQ152PCuaTZ4xuOk+DZgmw==:JytB08JRd+YafI++S8ZPnkRS+seBw3LXk0Zuwes5Kes=', 'Admin', 'ADMIN', NULL, NULL, NULL, NULL),
(2, 'livreur@boutique.tn', 'ee4uSTEK20rNcsiLC3blKA==:Ot3XDFC5EIyesFlfV7/syx0j69JGVTJYyBOsiDNBd6s=', 'Livreur', 'LIVREUR', NULL, NULL, NULL, NULL),
(3, 'yosr.benhamouda@esprit.tn', 'WnBxY8c3jdI4cluoHhTHVA==:JuN41JscMSk44yd1BhEDWbEKkU3jYL6f9SYjMOjPgYk=', 'yosr', 'CLIENT', NULL, 2, NULL, NULL),
(4, 'yosr@boutique.tn', 'CHV8PAYdvLHlaWerxaOphA==:d7WXQGqMqWNuuLz+29r6Gef3dcepWpVC5fmmtNa7vKs=', 'yosr', 'CLIENT', NULL, 3, NULL, NULL),
(5, 'youssef@boutique.tn', 'prctCJL+icGlX5TNIicvmA==:s9By1U7vS1M5BO+aZownRG8R0hlnc/ZV1KlZHwX+nkk=', 'youssef', 'CLIENT', NULL, 4, NULL, NULL),
(6, 'yosr@gmail.com', 'N9xA4IfJ9Yg/5JZUyHBLiA==:lz9QwZYNYKWcycjzBv9Jb/yfgyOZHkhIWdEtk0JRw8I=', 'yosr', 'CLIENT', NULL, 5, '52222222', NULL),
(7, 'yosr01@gmail.com', 'Qx9tNs4v7ALT1vPGImGQNQ==:UhpJhucoGVRdISlxhyTPrOC16cXU7wcli190TMd2qrM=', 'yosr', 'CLIENT', NULL, 6, '78551555', NULL),
(8, 'hamouda@admin.com', '/u4ZlXTmAJFUkOHA+sSLPQ==:H0FMxiZHqCcdP+Qu2rUF64fcun0xe6RyPTgF6s3gbvQ=', 'yosr', 'ADMIN', NULL, NULL, '', ''),
(9, 'sara@boutique.tn', 'IzZj9jz4bjQX8lB8IgBPpA==:MmYC0xH249BaNH7nf3pkk+VDtI5chZ749zPN22rJpSs=', 'sara', 'LIVREUR', NULL, NULL, '45628879', 'tunis');

-- --------------------------------------------------------

--
-- Structure de la table `ligne_commande`
--

CREATE TABLE `ligne_commande` (
  `id` bigint(20) NOT NULL,
  `prix_unitaire` decimal(38,2) DEFAULT NULL,
  `quantite` int(11) DEFAULT NULL,
  `commande_id` bigint(20) NOT NULL,
  `produit_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `ligne_commande`
--

INSERT INTO `ligne_commande` (`id`, `prix_unitaire`, `quantite`, `commande_id`, `produit_id`) VALUES
(1, 45.50, 2, 1, 1),
(2, 50.00, 1, 2, 1);

-- --------------------------------------------------------

--
-- Structure de la table `ligne_panier`
--

CREATE TABLE `ligne_panier` (
  `id` bigint(20) NOT NULL,
  `quantite` int(11) NOT NULL,
  `client_id` bigint(20) DEFAULT NULL,
  `produit_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `livraison`
--

CREATE TABLE `livraison` (
  `id` bigint(20) NOT NULL,
  `adresse` varchar(255) DEFAULT NULL,
  `date_expedition` date DEFAULT NULL,
  `date_livraison` date DEFAULT NULL,
  `numero_suivi` varchar(255) DEFAULT NULL,
  `statut` enum('EN_COURS','LIVREE','PREPARATION') DEFAULT NULL,
  `transporteur` varchar(255) DEFAULT NULL,
  `commande_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `livraison`
--

INSERT INTO `livraison` (`id`, `adresse`, `date_expedition`, `date_livraison`, `numero_suivi`, `statut`, `transporteur`, `commande_id`) VALUES
(1, 'Tunis', '2026-12-26', NULL, 'TN001', 'EN_COURS', 'Aramex', 1);

-- --------------------------------------------------------

--
-- Structure de la table `produit`
--

CREATE TABLE `produit` (
  `id` bigint(20) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `nom` varchar(255) NOT NULL,
  `prix` decimal(38,2) NOT NULL,
  `stock` int(11) NOT NULL,
  `artisan_id` bigint(20) NOT NULL,
  `categorie_id` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `produit`
--

INSERT INTO `produit` (`id`, `description`, `nom`, `prix`, `stock`, `artisan_id`, `categorie_id`) VALUES
(1, 'Vase peint à la main', 'Vase artisanal', 50.00, 7, 2, 2);

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `artisan`
--
ALTER TABLE `artisan`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `avis`
--
ALTER TABLE `avis`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKeqk4ukmfp39bo0u4wfiqlvtqr` (`client_id`),
  ADD KEY `FKs5ksb692a14rqvhep20643pc7` (`produit_id`);

--
-- Index pour la table `categorie`
--
ALTER TABLE `categorie`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `client`
--
ALTER TABLE `client`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `commande`
--
ALTER TABLE `commande`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FK79q1nginx2k3m83vi3bt3rlon` (`client_id`);

--
-- Index pour la table `compte`
--
ALTER TABLE `compte`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UK55pqxvdmn5q8piy3nc1b3lr69` (`email`),
  ADD KEY `FK1bvp35m05mdg54kq84gmba88e` (`artisan_id`),
  ADD KEY `FK5qv5tcfmwu2mli0brm27y13gl` (`client_id`);

--
-- Index pour la table `ligne_commande`
--
ALTER TABLE `ligne_commande`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKaff2bjyreiuyi723relg10spm` (`commande_id`),
  ADD KEY `FK5ykb96p8me6913jyiwbe8nyj5` (`produit_id`);

--
-- Index pour la table `ligne_panier`
--
ALTER TABLE `ligne_panier`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKhbyq7v317a0e8ihmqdpst3t4c` (`client_id`),
  ADD KEY `FKkilhmf15lbbseartkx1dq7c7o` (`produit_id`);

--
-- Index pour la table `livraison`
--
ALTER TABLE `livraison`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `UK1nl3j7yj3yq91ul57uujh5lrw` (`commande_id`);

--
-- Index pour la table `produit`
--
ALTER TABLE `produit`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKt3k8bgny1fo0jxt0vbiwjpkpt` (`artisan_id`),
  ADD KEY `FK52xhp55kbbl6u4rbluxm3g9hw` (`categorie_id`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `artisan`
--
ALTER TABLE `artisan`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `avis`
--
ALTER TABLE `avis`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `categorie`
--
ALTER TABLE `categorie`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `client`
--
ALTER TABLE `client`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT pour la table `commande`
--
ALTER TABLE `commande`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `compte`
--
ALTER TABLE `compte`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT pour la table `ligne_commande`
--
ALTER TABLE `ligne_commande`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `ligne_panier`
--
ALTER TABLE `ligne_panier`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT pour la table `livraison`
--
ALTER TABLE `livraison`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `produit`
--
ALTER TABLE `produit`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `avis`
--
ALTER TABLE `avis`
  ADD CONSTRAINT `FKeqk4ukmfp39bo0u4wfiqlvtqr` FOREIGN KEY (`client_id`) REFERENCES `client` (`id`),
  ADD CONSTRAINT `FKs5ksb692a14rqvhep20643pc7` FOREIGN KEY (`produit_id`) REFERENCES `produit` (`id`);

--
-- Contraintes pour la table `commande`
--
ALTER TABLE `commande`
  ADD CONSTRAINT `FK79q1nginx2k3m83vi3bt3rlon` FOREIGN KEY (`client_id`) REFERENCES `client` (`id`);

--
-- Contraintes pour la table `compte`
--
ALTER TABLE `compte`
  ADD CONSTRAINT `FK1bvp35m05mdg54kq84gmba88e` FOREIGN KEY (`artisan_id`) REFERENCES `artisan` (`id`),
  ADD CONSTRAINT `FK5qv5tcfmwu2mli0brm27y13gl` FOREIGN KEY (`client_id`) REFERENCES `client` (`id`);

--
-- Contraintes pour la table `ligne_commande`
--
ALTER TABLE `ligne_commande`
  ADD CONSTRAINT `FK5ykb96p8me6913jyiwbe8nyj5` FOREIGN KEY (`produit_id`) REFERENCES `produit` (`id`),
  ADD CONSTRAINT `FKaff2bjyreiuyi723relg10spm` FOREIGN KEY (`commande_id`) REFERENCES `commande` (`id`);

--
-- Contraintes pour la table `ligne_panier`
--
ALTER TABLE `ligne_panier`
  ADD CONSTRAINT `FKhbyq7v317a0e8ihmqdpst3t4c` FOREIGN KEY (`client_id`) REFERENCES `client` (`id`),
  ADD CONSTRAINT `FKkilhmf15lbbseartkx1dq7c7o` FOREIGN KEY (`produit_id`) REFERENCES `produit` (`id`);

--
-- Contraintes pour la table `livraison`
--
ALTER TABLE `livraison`
  ADD CONSTRAINT `FKouvi45brhke9hr6sjshfjclro` FOREIGN KEY (`commande_id`) REFERENCES `commande` (`id`);

--
-- Contraintes pour la table `produit`
--
ALTER TABLE `produit`
  ADD CONSTRAINT `FK52xhp55kbbl6u4rbluxm3g9hw` FOREIGN KEY (`categorie_id`) REFERENCES `categorie` (`id`),
  ADD CONSTRAINT `FKt3k8bgny1fo0jxt0vbiwjpkpt` FOREIGN KEY (`artisan_id`) REFERENCES `artisan` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
