-- ============================================================
--  Projet POS - Restaurant Rapide (Inspiré de PFK)
--  Base de données : MariaDB
-- ============================================================

CREATE DATABASE IF NOT EXISTS pos_restaurant
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE pos_restaurant;

-- ============================================================
--  TABLE : Produits
-- ============================================================
CREATE TABLE Produits (
    id_produit   INT            NOT NULL AUTO_INCREMENT,
    nom          VARCHAR(100)   NOT NULL,
    description  VARCHAR(255)       NULL,
    prix         DECIMAL(10, 2) NOT NULL,
    categorie    VARCHAR(50)    NOT NULL,
    actif        TINYINT(1)     NOT NULL DEFAULT 1,

    CONSTRAINT pk_produits       PRIMARY KEY (id_produit),
    CONSTRAINT chk_prix_positif  CHECK (prix >= 0.00)
);

-- ============================================================
--  TABLE : Commandes
-- ============================================================
CREATE TABLE Commandes (
    id_commande   INT            NOT NULL AUTO_INCREMENT,
    date_commande DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    sous_total    DECIMAL(10, 2) NOT NULL,
    tps           DECIMAL(10, 2) NOT NULL,
    tvq           DECIMAL(10, 2) NOT NULL,
    total_final   DECIMAL(10, 2) NOT NULL,
    statut        VARCHAR(20)    NOT NULL DEFAULT 'complétée',

    CONSTRAINT pk_commandes            PRIMARY KEY (id_commande),
    CONSTRAINT chk_sous_total_positif  CHECK (sous_total >= 0.00),
    CONSTRAINT chk_total_positif       CHECK (total_final >= 0.00)
);

-- ============================================================
--  TABLE : Ligne_Commandes
-- ============================================================
CREATE TABLE Ligne_Commandes (
    id_ligne         INT            NOT NULL AUTO_INCREMENT,
    id_commande      INT            NOT NULL,
    id_produit       INT            NOT NULL,
    quantite         INT            NOT NULL DEFAULT 1,
    prix_unitaire    DECIMAL(10, 2) NOT NULL,
    sous_total_ligne DECIMAL(10, 2) NOT NULL,

    CONSTRAINT pk_ligne_commandes    PRIMARY KEY (id_ligne),
    CONSTRAINT fk_lc_commande        FOREIGN KEY (id_commande) REFERENCES Commandes(id_commande)
                                     ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_lc_produit         FOREIGN KEY (id_produit)  REFERENCES Produits(id_produit)
                                     ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_quantite_positive CHECK (quantite > 0),
    CONSTRAINT chk_prix_unitaire_pos CHECK (prix_unitaire >= 0.00)
);

CREATE INDEX idx_commandes_date ON Commandes(date_commande);
CREATE INDEX idx_lc_id_commande ON Ligne_Commandes(id_commande);
CREATE INDEX idx_lc_id_produit  ON Ligne_Commandes(id_produit);

-- ============================================================
--  SEED DATA — Menu inspiré de PFK (prix HORS TAXES)
-- ============================================================
INSERT INTO Produits (nom, description, prix, categorie) VALUES
    ('Sandwich Croustillant',      'Poulet croustillant, laitue, mayo, pain brioché',          9.99,  'Repas'),
    ('Seau Familial 8 morceaux',   '8 morceaux assaisonnés — recette originale',               29.99, 'Repas'),
    ('Burger Double',              'Double poulet grillé, sauce barbecue, oignons croustillants', 12.49, 'Repas'),
    ('Poutine Classique',          'Frites, sauce brune, fromage en grains',                   7.49,  'Accompagnement'),
    ('Frites Moyennes',            'Frites croustillantes format moyen',                       4.29,  'Accompagnement'),
    ('Salade Coleslaw',            'Chou, carottes, vinaigrette maison',                       3.49,  'Accompagnement'),
    ('Pepsi Moyen',                'Boisson gazeuse 22 oz',                                    2.99,  'Boisson'),
    ('Limonade Maison',            'Citron pressé, menthe, eau pétillante',                    3.49,  'Boisson'),
    ('Lait Frappé Vanille',        'Lait frappé onctueux à la vanille',                        4.99,  'Boisson'),
    ('Gâteau au Fromage NY',       'Tranche crémeuse, coulis de fraise',                       3.99,  'Dessert'),
    ('Biscuit Maison',             'Biscuit au beurre, servi chaud',                           1.99,  'Dessert');
