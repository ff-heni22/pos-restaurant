-- Réparer uniquement les produits de démonstration dont les caractères
-- UTF-8 ont été remplacés par des points d'interrogation à l'import.
-- Aucune suppression, aucun changement de prix, d'identifiant ou de commande.
-- Le script est idempotent et ne touche pas aux libellés personnalisés.
SET NAMES utf8mb4;
USE pos_restaurant;
START TRANSACTION;
SET @produits_corriges = 0;

UPDATE Produits
SET nom = 'Sandwich Croustillant', description = 'Poulet croustillant, laitue, mayo, pain brioché'
WHERE prix = 9.99
  AND BINARY categorie = 'Repas'
  AND BINARY nom IN ('Sandwich Croustillant', 'Sandwich Croustillant')
  AND BINARY description IN ('Poulet croustillant, laitue, mayo, pain brioché', 'Poulet croustillant, laitue, mayo, pain brioch??')
  AND (BINARY nom <> 'Sandwich Croustillant' OR BINARY description <> 'Poulet croustillant, laitue, mayo, pain brioché');
SET @produits_corriges = @produits_corriges + ROW_COUNT();

UPDATE Produits
SET nom = 'Seau Familial 8 morceaux', description = '8 morceaux assaisonnés — recette originale'
WHERE prix = 29.99
  AND BINARY categorie = 'Repas'
  AND BINARY nom IN ('Seau Familial 8 morceaux', 'Seau Familial 8 morceaux')
  AND BINARY description IN ('8 morceaux assaisonnés — recette originale', '8 morceaux assaisonn??s ??? recette originale')
  AND (BINARY nom <> 'Seau Familial 8 morceaux' OR BINARY description <> '8 morceaux assaisonnés — recette originale');
SET @produits_corriges = @produits_corriges + ROW_COUNT();

UPDATE Produits
SET nom = 'Burger Double', description = 'Double poulet grillé, sauce barbecue, oignons croustillants'
WHERE prix = 12.49
  AND BINARY categorie = 'Repas'
  AND BINARY nom IN ('Burger Double', 'Burger Double')
  AND BINARY description IN ('Double poulet grillé, sauce barbecue, oignons croustillants', 'Double poulet grill??, sauce barbecue, oignons croustillants')
  AND (BINARY nom <> 'Burger Double' OR BINARY description <> 'Double poulet grillé, sauce barbecue, oignons croustillants');
SET @produits_corriges = @produits_corriges + ROW_COUNT();

UPDATE Produits
SET nom = 'Limonade Maison', description = 'Citron pressé, menthe, eau pétillante'
WHERE prix = 3.49
  AND BINARY categorie = 'Boisson'
  AND BINARY nom IN ('Limonade Maison', 'Limonade Maison')
  AND BINARY description IN ('Citron pressé, menthe, eau pétillante', 'Citron press??, menthe, eau p??tillante')
  AND (BINARY nom <> 'Limonade Maison' OR BINARY description <> 'Citron pressé, menthe, eau pétillante');
SET @produits_corriges = @produits_corriges + ROW_COUNT();

UPDATE Produits
SET nom = 'Lait Frappé Vanille', description = 'Lait frappé onctueux à la vanille'
WHERE prix = 4.99
  AND BINARY categorie = 'Boisson'
  AND BINARY nom IN ('Lait Frappé Vanille', 'Lait Frapp?? Vanille')
  AND BINARY description IN ('Lait frappé onctueux à la vanille', 'Lait frapp?? onctueux ?? la vanille')
  AND (BINARY nom <> 'Lait Frappé Vanille' OR BINARY description <> 'Lait frappé onctueux à la vanille');
SET @produits_corriges = @produits_corriges + ROW_COUNT();

UPDATE Produits
SET nom = 'Gâteau au Fromage NY', description = 'Tranche crémeuse, coulis de fraise'
WHERE prix = 3.99
  AND BINARY categorie = 'Dessert'
  AND BINARY nom IN ('Gâteau au Fromage NY', 'G??teau au Fromage NY')
  AND BINARY description IN ('Tranche crémeuse, coulis de fraise', 'Tranche cr??meuse, coulis de fraise')
  AND (BINARY nom <> 'Gâteau au Fromage NY' OR BINARY description <> 'Tranche crémeuse, coulis de fraise');
SET @produits_corriges = @produits_corriges + ROW_COUNT();

COMMIT;

SELECT @produits_corriges AS produits_corriges;
SELECT id_produit, nom, description
FROM Produits
WHERE nom LIKE '%?%' OR description LIKE '%?%';
