using PosRestaurant.Api.Data;
using PosRestaurant.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// ── Services ──────────────────────────────────────────────────────────────────
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { Title = "POS Restaurant API", Version = "v1" });
});

// Injection de dépendances — Repository pattern
string? connectionString = builder.Configuration.GetConnectionString("MariaDB");
if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "Configurez la chaîne MariaDB via les secrets utilisateur .NET en développement " +
        "ou la variable d’environnement ConnectionStrings__MariaDB. Consultez le README.");
}

builder.Services.AddScoped<IProduitsRepository>(_ => new ProduitsRepository(connectionString));
builder.Services.AddScoped<ICommandesRepository>(_ => new CommandesRepository(connectionString));
builder.Services.AddScoped<ICommandeService, CommandeService>();

// CORS — permet au front-end (fichier HTML local) d'appeler l'API
builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendLocal", policy =>
    {
        policy.WithOrigins(
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "null"               // Pour ouvrir index.html directement depuis le disque
        )
        .AllowAnyHeader()
        .AllowAnyMethod();
    });
});

// ── Pipeline HTTP ─────────────────────────────────────────────────────────────
var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("FrontendLocal");
app.MapControllers();

app.Run();
