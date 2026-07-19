using PosRestaurant.Api.Data;
using PosRestaurant.Api.DTOs;
using PosRestaurant.Api.Models;

namespace PosRestaurant.Api.Services;

// ── Interface ─────────────────────────────────────────────────────────────────

public interface ICommandeService
{
    Task<CommandeResponseDto>      CreerCommandeAsync(CreerCommandeDto dto);
    Task<CommandeResponseDto?>     ObtenirCommandeAsync(int id);
    Task<IEnumerable<CommandeResponseDto>> ObtenirToutesAsync();
}

// ── Implémentation ────────────────────────────────────────────────────────────

/// <summary>
/// Couche logique métier.
/// Responsabilités :
///   1. Valider la requête du front-end
///   2. Récupérer les prix réels depuis la BD (jamais faire confiance au client)
///   3. Calculer les taxes québécoises (TPS 5%, TVQ 9.975%)
///   4. Déléguer la persistance au repository
///   5. Construire le DTO de réponse
/// </summary>
public class CommandeService : ICommandeService
{
    // Taux de taxes du Québec — constantes typées en decimal
    private const decimal TauxTPS = 0.05m;
    private const decimal TauxTVQ = 0.09975m;

    private readonly IProduitsRepository  _produitsRepo;
    private readonly ICommandesRepository _commandesRepo;

    public CommandeService(
        IProduitsRepository  produitsRepo,
        ICommandesRepository commandesRepo)
    {
        _produitsRepo  = produitsRepo;
        _commandesRepo = commandesRepo;
    }

    public async Task<CommandeResponseDto> CreerCommandeAsync(CreerCommandeDto dto)
    {
        // ── 1. Validation de base ─────────────────────────────────────────────
        if (dto.Lignes is null || dto.Lignes.Count == 0)
            throw new ArgumentException("La commande doit contenir au moins un article.");

        var lignesModele = new List<LigneCommande>();
        decimal sousTotal = 0m;

        // ── 2. Construire les lignes en vérifiant les prix en BD ──────────────
        foreach (var ligneDto in dto.Lignes)
        {
            if (ligneDto.Quantite <= 0)
                throw new ArgumentException($"La quantité pour le produit {ligneDto.IdProduit} doit être supérieure à 0.");

            // Chercher le produit EN BASE DE DONNÉES (ne jamais utiliser le prix du client)
            var produit = await _produitsRepo.ObtenirParIdAsync(ligneDto.IdProduit)
                ?? throw new KeyNotFoundException($"Produit introuvable : id={ligneDto.IdProduit}");

            decimal sousTotalLigne = produit.Prix * ligneDto.Quantite;

            lignesModele.Add(new LigneCommande
            {
                IdProduit      = produit.IdProduit,
                NomProduit     = produit.Nom,
                Quantite       = ligneDto.Quantite,
                PrixUnitaire   = produit.Prix,
                SousTotalLigne = sousTotalLigne
            });

            sousTotal += sousTotalLigne;
        }

        // ── 3. Calcul des taxes québécoises ───────────────────────────────────
        //    Math.Round(..., 2, MidpointRounding.AwayFromZero) = arrondi standard
        decimal tps = Math.Round(sousTotal * TauxTPS, 2, MidpointRounding.AwayFromZero);
        decimal tvq = Math.Round(sousTotal * TauxTVQ, 2, MidpointRounding.AwayFromZero);
        decimal totalFinal = sousTotal + tps + tvq;

        // ── 4. Construire l'objet Commande et persister ───────────────────────
        var commande = new Commande
        {
            SousTotal  = sousTotal,
            Tps        = tps,
            Tvq        = tvq,
            TotalFinal = totalFinal,
            Statut     = "complétée",
            Lignes     = lignesModele
        };

        int idGenere = await _commandesRepo.CreerCommandeAsync(commande);
        commande.IdCommande   = idGenere;
        commande.DateCommande = DateTime.Now;

        // ── 5. Construire et retourner le DTO de réponse ──────────────────────
        return VersResponseDto(commande);
    }

    public async Task<CommandeResponseDto?> ObtenirCommandeAsync(int id)
    {
        var commande = await _commandesRepo.ObtenirParIdAsync(id);
        return commande is null ? null : VersResponseDto(commande);
    }

    public async Task<IEnumerable<CommandeResponseDto>> ObtenirToutesAsync()
    {
        var commandes = await _commandesRepo.ObtenirToutesAsync();
        return commandes.Select(VersResponseDto);
    }

    // ── Convertisseur privé : Commande (modèle) → CommandeResponseDto ─────────
    private static CommandeResponseDto VersResponseDto(Commande c) => new()
    {
        IdCommande   = c.IdCommande,
        DateCommande = c.DateCommande,
        SousTotal    = c.SousTotal,
        Tps          = c.Tps,
        Tvq          = c.Tvq,
        TotalFinal   = c.TotalFinal,
        Statut       = c.Statut,
        Lignes       = c.Lignes.Select(l => new LigneResponseDto
        {
            NomProduit     = l.NomProduit,
            Quantite       = l.Quantite,
            PrixUnitaire   = l.PrixUnitaire,
            SousTotalLigne = l.SousTotalLigne
        }).ToList()
    };
}
