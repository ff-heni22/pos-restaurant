using Microsoft.AspNetCore.Mvc;
using PosRestaurant.Api.Data;
using PosRestaurant.Api.Models;

namespace PosRestaurant.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProduitsController : ControllerBase
{
    private readonly IProduitsRepository _repo;

    public ProduitsController(IProduitsRepository repo)
    {
        _repo = repo;
    }

    // GET api/produits
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Produit>>> ObtenirTous()
    {
        var produits = await _repo.ObtenirTousAsync();
        return Ok(produits);
    }

    // GET api/produits/3
    [HttpGet("{id:int}")]
    public async Task<ActionResult<Produit>> ObtenirParId(int id)
    {
        var produit = await _repo.ObtenirParIdAsync(id);
        if (produit is null) return NotFound($"Produit {id} introuvable.");
        return Ok(produit);
    }
}
