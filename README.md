# 🍗 POS Restaurant — Système de caisse (PFK-inspiré)

Projet d'été — Techniques de l'informatique, Québec  
Stack : **MariaDB + C# ASP.NET Core + HTML/CSS/Vanilla JS**

---

## Structure du projet

```
pos-restaurant/
├── database/
│   └── pos_database.sql          ← Script de création + seed
├── backend/
│   ├── PosRestaurant.Api.csproj
│   ├── appsettings.json           ← Chaîne de connexion MariaDB
│   ├── Program.cs
│   ├── Controllers/
│   │   ├── ProduitsController.cs
│   │   └── CommandesController.cs
│   ├── Models/
│   │   ├── Produit.cs
│   │   ├── Commande.cs
│   │   └── LigneCommande.cs
│   ├── DTOs/
│   │   └── CommandeDtos.cs
│   ├── Services/
│   │   └── CommandeService.cs
│   └── Data/
│       ├── ProduitsRepository.cs
│       └── CommandesRepository.cs
└── frontend/
    ├── index.html
    ├── css/style.css
    └── js/
        ├── api.js
        ├── panier.js
        ├── ui.js
        └── main.js
```

---

## Démarrage rapide

### 1. Base de données (MariaDB)

```bash
mysql -u root -p < database/pos_database.sql
```

### 2. Back-end C#

```bash
# Dans le dossier backend/
# 1. Modifier appsettings.json — remplacer TON_MOT_DE_PASSE
# 2. Restaurer les packages NuGet
dotnet restore

# 3. Démarrer le serveur API
dotnet run
# → API disponible sur http://localhost:5000
# → Swagger UI : http://localhost:5000/swagger
```

### 3. Front-end

```bash
# Dans le dossier frontend/, lancer un petit serveur HTTP local
# Option A — Python (intégré sur macOS/Linux)
python3 -m http.server 3000

# Option B — Node.js (npx)
npx serve . -p 3000

# → Ouvrir http://localhost:3000 dans le navigateur
```

---

## Endpoints de l'API

| Méthode | URL                   | Description                          |
|---------|-----------------------|--------------------------------------|
| GET     | /api/produits         | Tous les produits actifs du menu     |
| GET     | /api/produits/{id}    | Un produit par son id                |
| POST    | /api/commandes        | Créer une commande (panier → BD)     |
| GET     | /api/commandes        | 50 dernières commandes               |
| GET     | /api/commandes/{id}   | Détail d'une commande avec lignes    |

### Exemple — Corps POST /api/commandes

```json
{
  "lignes": [
    { "idProduit": 1, "quantite": 2 },
    { "idProduit": 5, "quantite": 1 }
  ]
}
```

### Réponse exemple

```json
{
  "idCommande": 1,
  "dateCommande": "2024-06-15T14:32:00",
  "lignes": [
    { "nomProduit": "Sandwich Croustillant", "quantite": 2, "prixUnitaire": 9.99, "sousTotalLigne": 19.98 },
    { "nomProduit": "Pepsi Moyen",           "quantite": 1, "prixUnitaire": 2.99, "sousTotalLigne":  2.99 }
  ],
  "sousTotal":   22.97,
  "tps":          1.15,
  "tvq":          2.29,
  "totalFinal":  26.41,
  "statut": "complétée"
}
```

---

## Calcul des taxes québécoises

```
TPS  = ROUND(sousTotal × 0.05,    2)
TVQ  = ROUND(sousTotal × 0.09975, 2)
TOTAL = sousTotal + TPS + TVQ
```

Arrondi : `MidpointRounding.AwayFromZero` (arrondi standard québécois).  
Type utilisé : `decimal` (C#) et `DECIMAL(10,2)` (MariaDB) — jamais `float` pour l'argent.

---

## Concepts POO appliqués

| Concept          | Où dans le projet                                    |
|------------------|------------------------------------------------------|
| Encapsulation    | Propriétés `{ get; set; }` dans Models/              |
| Interface        | `IProduitsRepository`, `ICommandeService`            |
| Injection de dép.| `Program.cs` — `AddScoped<IService, Service>()`     |
| Séparation des   | Controller → Service → Repository → BD              |
| responsabilités  |                                                      |
| Transaction SQL  | `CommandesRepository.CreerCommandeAsync()` — atomique|
| DTO pattern      | Ne jamais exposer les Models directement             |

---

## Prochaines étapes suggérées

- [ ] Authentification caissier (JWT ou session simple)
- [ ] Gestion des produits (CRUD admin)
- [ ] Rapport journalier des ventes
- [ ] Impression du reçu (window.print() ou PDF)
- [ ] Support paiement partiel / monnaie rendue
