# POS Restaurant — Système de caisse (PFK-inspiré)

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
│   ├── appsettings.json           ← Configuration sans identifiants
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
mysql --default-character-set=utf8mb4 -u root -p < database/pos_database.sql
```

Si le menu existe déjà avec des accents remplacés par `??`, ne relancez pas le script de création. Depuis la racine du dépôt, la correction ciblée suivante répare uniquement les valeurs d'origine mal encodées :

```cmd
mysql --default-character-set=utf8mb4 -u root -p < database/reparer_encodage.sql
```

### 2. Back-end C# (.NET 10)

Dans le dossier `backend/`, configurez votre chaîne de connexion avec les secrets utilisateur .NET, qui restent en dehors du dépôt Git. Remplacez les exemples de nom d'utilisateur et de mot de passe par les identifiants d'un compte MariaDB local dédié à l'application, ayant uniquement les droits nécessaires sur `pos_restaurant`.

Sous Windows (PowerShell) :

```powershell
cd backend
dotnet restore
dotnet user-secrets set "ConnectionStrings:MariaDB" "Server=localhost;Port=3306;Database=pos_restaurant;User ID=VOTRE_UTILISATEUR;Password=VOTRE_MOT_DE_PASSE;"
$env:ASPNETCORE_ENVIRONMENT = "Development"
dotnet run --urls http://localhost:5000
```

Sous Linux ou macOS (Bash), les mêmes commandes `dotnet` fonctionnent ; remplacez l'affectation de l'environnement par `export ASPNETCORE_ENVIRONMENT=Development`.

- API : http://localhost:5000
- Swagger (en développement) : http://localhost:5000/swagger

Pour un autre environnement, fournissez la chaîne via la variable `ConnectionStrings__MariaDB` avec le mécanisme de gestion des secrets de votre hébergeur. Le projet ne contient volontairement aucun identifiant de connexion dans `appsettings.json`. Ne publiez jamais une valeur réelle de connexion dans Git.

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

## Tests du panier (Node.js 22 ou supérieur)

Depuis la racine du dépôt :

```bash
cd frontend
npm test
```

Ces tests ne nécessitent aucune dépendance npm, aucune base de données ni aucun serveur. Ils vérifient notamment les quantités, les retraits, les montants en cents et les arrondis de taxes qui doivent correspondre au calcul de l'API C#.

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

## Photos du menu

Les 11 photos illustratives sont hébergées localement dans `frontend/images/`. Les images sont associées au nom du produit sans modification de la base de données. Les auteurs, liens vers les originaux et licences sont détaillés dans [les crédits photographiques](frontend/images/credits.html). Les fichiers sont des miniatures Wikimedia Commons ; les licences des photos restent distinctes de celle du code.
