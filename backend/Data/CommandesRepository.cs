using MySqlConnector;
using PosRestaurant.Api.Models;

namespace PosRestaurant.Api.Data;

// ── Interface ─────────────────────────────────────────────────────────────────

public interface ICommandesRepository
{
    Task<int>               CreerCommandeAsync(Commande commande);
    Task<Commande?>         ObtenirParIdAsync(int id);
    Task<IEnumerable<Commande>> ObtenirToutesAsync();
}

// ── Implémentation ────────────────────────────────────────────────────────────

/// <summary>
/// Accès aux données des tables Commandes et Ligne_Commandes.
/// Utilise une transaction SQL pour garantir l'intégrité :
/// la commande ET ses lignes s'insèrent ensemble ou pas du tout.
/// </summary>
public class CommandesRepository : ICommandesRepository
{
    private readonly string _connectionString;

    public CommandesRepository(string connectionString)
    {
        _connectionString = connectionString;
    }

    /// <summary>
    /// Insère une commande et toutes ses lignes dans une transaction atomique.
    /// Retourne l'id_commande généré par MariaDB.
    /// </summary>
    public async Task<int> CreerCommandeAsync(Commande commande)
    {
        await using var connexion = new MySqlConnection(_connectionString);
        await connexion.OpenAsync();

        // ── TRANSACTION : tout réussit ou tout échoue ─────────────────────────
        await using var transaction = await connexion.BeginTransactionAsync();

        try
        {
            // 1) Insérer la commande principale
            const string sqlCommande = @"
                INSERT INTO Commandes (sous_total, tps, tvq, total_final, statut)
                VALUES (@sousTotal, @tps, @tvq, @totalFinal, @statut);
                SELECT LAST_INSERT_ID();";

            int idCommande;

            await using (var cmd = new MySqlCommand(sqlCommande, connexion, transaction))
            {
                cmd.Parameters.AddWithValue("@sousTotal",   commande.SousTotal);
                cmd.Parameters.AddWithValue("@tps",         commande.Tps);
                cmd.Parameters.AddWithValue("@tvq",         commande.Tvq);
                cmd.Parameters.AddWithValue("@totalFinal",  commande.TotalFinal);
                cmd.Parameters.AddWithValue("@statut",      commande.Statut);

                var resultat = await cmd.ExecuteScalarAsync();
                idCommande = Convert.ToInt32(resultat);
            }

            // 2) Insérer chaque ligne de commande
            const string sqlLigne = @"
                INSERT INTO Ligne_Commandes (id_commande, id_produit, quantite, prix_unitaire, sous_total_ligne)
                VALUES (@idCommande, @idProduit, @quantite, @prixUnitaire, @sousTotalLigne)";

            foreach (var ligne in commande.Lignes)
            {
                await using var cmdLigne = new MySqlCommand(sqlLigne, connexion, transaction);
                cmdLigne.Parameters.AddWithValue("@idCommande",     idCommande);
                cmdLigne.Parameters.AddWithValue("@idProduit",      ligne.IdProduit);
                cmdLigne.Parameters.AddWithValue("@quantite",       ligne.Quantite);
                cmdLigne.Parameters.AddWithValue("@prixUnitaire",   ligne.PrixUnitaire);
                cmdLigne.Parameters.AddWithValue("@sousTotalLigne", ligne.SousTotalLigne);
                await cmdLigne.ExecuteNonQueryAsync();
            }

            await transaction.CommitAsync();
            return idCommande;
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;  // Relancer l'exception pour que le controller la gère
        }
    }

    public async Task<Commande?> ObtenirParIdAsync(int id)
    {
        await using var connexion = new MySqlConnection(_connectionString);
        await connexion.OpenAsync();

        const string sqlCommande = @"
            SELECT id_commande, date_commande, sous_total, tps, tvq, total_final, statut
            FROM   Commandes
            WHERE  id_commande = @id";

        Commande? commande = null;

        await using (var cmd = new MySqlCommand(sqlCommande, connexion))
        {
            cmd.Parameters.AddWithValue("@id", id);
            await using var reader = await cmd.ExecuteReaderAsync();

            if (await reader.ReadAsync())
                commande = MapperCommande(reader);
        }

        if (commande is null) return null;

        // Charger les lignes de cette commande
        const string sqlLignes = @"
            SELECT lc.id_ligne, lc.id_commande, lc.id_produit, lc.quantite,
                   lc.prix_unitaire, lc.sous_total_ligne, p.nom AS nom_produit
            FROM   Ligne_Commandes lc
            JOIN   Produits p ON p.id_produit = lc.id_produit
            WHERE  lc.id_commande = @id";

        await using (var cmdLignes = new MySqlCommand(sqlLignes, connexion))
        {
            cmdLignes.Parameters.AddWithValue("@id", id);
            await using var readerLignes = await cmdLignes.ExecuteReaderAsync();

            while (await readerLignes.ReadAsync())
                commande.Lignes.Add(MapperLigne(readerLignes));
        }

        return commande;
    }

    public async Task<IEnumerable<Commande>> ObtenirToutesAsync()
    {
        var commandes = new List<Commande>();

        await using var connexion = new MySqlConnection(_connectionString);
        await connexion.OpenAsync();

        const string sql = @"
            SELECT id_commande, date_commande, sous_total, tps, tvq, total_final, statut
            FROM   Commandes
            ORDER BY date_commande DESC
            LIMIT 50";

        await using var cmd = new MySqlCommand(sql, connexion);
        await using var reader = await cmd.ExecuteReaderAsync();

        while (await reader.ReadAsync())
            commandes.Add(MapperCommande(reader));

        return commandes;
    }

    // ── Mappeurs privés ───────────────────────────────────────────────────────

    private static Commande MapperCommande(MySqlDataReader r) => new()
    {
        IdCommande   = r.GetInt32("id_commande"),
        DateCommande = r.GetDateTime("date_commande"),
        SousTotal    = r.GetDecimal("sous_total"),
        Tps          = r.GetDecimal("tps"),
        Tvq          = r.GetDecimal("tvq"),
        TotalFinal   = r.GetDecimal("total_final"),
        Statut       = r.GetString("statut")
    };

    private static LigneCommande MapperLigne(MySqlDataReader r) => new()
    {
        IdLigne        = r.GetInt32("id_ligne"),
        IdCommande     = r.GetInt32("id_commande"),
        IdProduit      = r.GetInt32("id_produit"),
        Quantite       = r.GetInt32("quantite"),
        PrixUnitaire   = r.GetDecimal("prix_unitaire"),
        SousTotalLigne = r.GetDecimal("sous_total_ligne"),
        NomProduit     = r.GetString("nom_produit")
    };
}
