namespace PosRestaurant.Api.DTOs;

// ── Requête (ce que le front-end ENVOIE) ──────────────────────────────────────

/// <summary>
/// DTO reçu du front-end pour créer une nouvelle commande.
/// </summary>
public class CreerCommandeDto
{
    public List<LigneCommandeDto> Lignes { get; set; } = new();
}

/// <summary>
/// Une ligne du panier envoyée par le front-end.
/// </summary>
public class LigneCommandeDto
{
    public int IdProduit { get; set; }
    public int Quantite  { get; set; }
}

// ── Réponse (ce que l'API RETOURNE) ──────────────────────────────────────────

/// <summary>
/// DTO retourné au front-end après création d'une commande.
/// Contient le récapitulatif complet avec taxes calculées.
/// </summary>
public class CommandeResponseDto
{
    public int                        IdCommande    { get; set; }
    public DateTime                   DateCommande  { get; set; }
    public List<LigneResponseDto>     Lignes        { get; set; } = new();
    public decimal                    SousTotal     { get; set; }
    public decimal                    Tps           { get; set; }
    public decimal                    Tvq           { get; set; }
    public decimal                    TotalFinal    { get; set; }
    public string                     Statut        { get; set; } = string.Empty;
}

/// <summary>
/// Ligne de commande dans la réponse (inclut le nom du produit pour affichage).
/// </summary>
public class LigneResponseDto
{
    public string  NomProduit     { get; set; } = string.Empty;
    public int     Quantite       { get; set; }
    public decimal PrixUnitaire   { get; set; }
    public decimal SousTotalLigne { get; set; }
}
