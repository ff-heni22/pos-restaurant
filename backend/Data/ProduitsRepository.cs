using MySqlConnector;
using PosRestaurant.Api.Models;

namespace PosRestaurant.Api.Data;

// ── Interface ─────────────────────────────────────────────────────────────────

public interface IProduitsRepository
{
    Task<IEnumerable<Produit>> ObtenirTousAsync();
    Task<Produit?>             ObtenirParIdAsync(int id);
}

// ── Implémentation ────────────────────────────────────────────────────────────

/// <summary>
/// Accès aux données de la table Produits via ADO.NET (MySqlConnector).
/// Pas d'ORM — SQL pur pour bien comprendre ce qui se passe.
/// </summary>
public class ProduitsRepository : IProduitsRepository
{
    private readonly string _connectionString;

    public ProduitsRepository(string connectionString)
    {
        _connectionString = connectionString;
    }

    public async Task<IEnumerable<Produit>> ObtenirTousAsync()
    {
        var produits = new List<Produit>();

        await using var connexion = new MySqlConnection(_connectionString);
        await connexion.OpenAsync();

        const string sql = @"
            SELECT id_produit, nom, description, prix, categorie, actif
            FROM   Produits
            WHERE  actif = 1
            ORDER BY categorie, nom";

        await using var cmd = new MySqlCommand(sql, connexion);
        await using var reader = await cmd.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            produits.Add(MapperProduit(reader));
        }

        return produits;
    }

    public async Task<Produit?> ObtenirParIdAsync(int id)
    {
        await using var connexion = new MySqlConnection(_connectionString);
        await connexion.OpenAsync();

        const string sql = @"
            SELECT id_produit, nom, description, prix, categorie, actif
            FROM   Produits
            WHERE  id_produit = @id AND actif = 1";

        await using var cmd = new MySqlCommand(sql, connexion);
        cmd.Parameters.AddWithValue("@id", id);

        await using var reader = await cmd.ExecuteReaderAsync();

        if (await reader.ReadAsync())
            return MapperProduit(reader);

        return null;
    }

    // ── Méthode privée : hydrate un objet Produit depuis un DataReader ────────
    private static Produit MapperProduit(MySqlDataReader reader) => new()
    {
        IdProduit   = reader.GetInt32("id_produit"),
        Nom         = reader.GetString("nom"),
        Description = reader.IsDBNull(reader.GetOrdinal("description")) ? null : reader.GetString("description"),
        Prix        = reader.GetDecimal("prix"),
        Categorie   = reader.GetString("categorie"),
        Actif       = reader.GetBoolean("actif")
    };
}
