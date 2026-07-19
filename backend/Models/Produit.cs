namespace PosRestaurant.Api.Models;

/// <summary>
/// Représente un article du menu.
/// Correspond directement à la table `Produits` dans MariaDB.
/// </summary>
public class Produit
{
    public int     IdProduit   { get; set; }
    public string  Nom         { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal Prix        { get; set; }   // Toujours decimal pour l'argent
    public string  Categorie   { get; set; } = string.Empty;
    public bool    Actif       { get; set; } = true;
}
