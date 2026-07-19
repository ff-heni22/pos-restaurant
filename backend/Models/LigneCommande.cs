namespace PosRestaurant.Api.Models;

/// <summary>
/// Représente une ligne d'article dans une commande.
/// Correspond à la table `Ligne_Commandes` dans MariaDB.
/// </summary>
public class LigneCommande
{
    public int     IdLigne        { get; set; }
    public int     IdCommande     { get; set; }
    public int     IdProduit      { get; set; }
    public int     Quantite       { get; set; }
    public decimal PrixUnitaire   { get; set; }  // Snapshot du prix au moment de la vente
    public decimal SousTotalLigne { get; set; }  // Quantite * PrixUnitaire

    // Propriété de navigation (non persistée en BD, utile pour les réponses JSON)
    public string NomProduit { get; set; } = string.Empty;
}
