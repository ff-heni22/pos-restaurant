namespace PosRestaurant.Api.Models;

/// <summary>
/// Représente une transaction complète (une vente).
/// Correspond à la table `Commandes` dans MariaDB.
/// </summary>
public class Commande
{
    public int               IdCommande   { get; set; }
    public DateTime          DateCommande { get; set; }
    public decimal           SousTotal    { get; set; }
    public decimal           Tps          { get; set; }
    public decimal           Tvq          { get; set; }
    public decimal           TotalFinal   { get; set; }
    public string            Statut       { get; set; } = "complétée";
    public List<LigneCommande> Lignes     { get; set; } = new();
}
