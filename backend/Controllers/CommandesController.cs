using Microsoft.AspNetCore.Mvc;
using PosRestaurant.Api.DTOs;
using PosRestaurant.Api.Services;

namespace PosRestaurant.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CommandesController : ControllerBase
{
    private readonly ICommandeService _service;
    private readonly ILogger<CommandesController> _logger;

    public CommandesController(ICommandeService service, ILogger<CommandesController> logger)
    {
        _service = service;
        _logger  = logger;
    }

    // POST api/commandes
    [HttpPost]
    public async Task<ActionResult<CommandeResponseDto>> Creer([FromBody] CreerCommandeDto dto)
    {
        try
        {
            var reponse = await _service.CreerCommandeAsync(dto);
            return CreatedAtAction(nameof(ObtenirParId), new { id = reponse.IdCommande }, reponse);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ex.Message);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erreur lors de la création de la commande.");
            return StatusCode(500, "Erreur interne du serveur.");
        }
    }

    // GET api/commandes
    [HttpGet]
    public async Task<ActionResult<IEnumerable<CommandeResponseDto>>> ObtenirToutes()
    {
        var commandes = await _service.ObtenirToutesAsync();
        return Ok(commandes);
    }

    // GET api/commandes/5
    [HttpGet("{id:int}")]
    public async Task<ActionResult<CommandeResponseDto>> ObtenirParId(int id)
    {
        var commande = await _service.ObtenirCommandeAsync(id);
        if (commande is null) return NotFound($"Commande {id} introuvable.");
        return Ok(commande);
    }
}
