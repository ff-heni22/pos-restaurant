// ============================================================
//  main.js — Point d'entrée du front-end
//  Orchestre api.js + panier.js + ui.js
// ============================================================

import * as API    from './api.js';
import * as Panier from './panier.js';
import * as UI     from './ui.js?v=menu-photos-1';

// ── Callbacks partagés ────────────────────────────────────────────────────────

function onRetirer(idProduit) {
    Panier.retirerArticle(idProduit);
    UI.rafraichirPanier(onRetirer, onSupprimer);
}

function onSupprimer(idProduit) {
    Panier.supprimerArticle(idProduit);
    UI.rafraichirPanier(onRetirer, onSupprimer);
}

function onAjouter(produit) {
    Panier.ajouterArticle(produit);
    UI.rafraichirPanier(onRetirer, onSupprimer);
    UI.afficherToast(`${produit.nom} ajouté au panier`, 'success');
}

// ── Initialisation ────────────────────────────────────────────────────────────

async function init() {
    UI.toggleSpinner(true);
    try {
        const produits = await API.fetchProduits();
        UI.afficherProduits(produits, onAjouter);
        UI.rafraichirPanier(onRetirer, onSupprimer);
    } catch (err) {
        UI.afficherToast('Impossible de charger le menu. Le serveur est-il démarré ?', 'erreur');
        console.error(err);
    } finally {
        UI.toggleSpinner(false);
    }
}

// ── Bouton Commander ──────────────────────────────────────────────────────────

document.getElementById('btn-commander')?.addEventListener('click', async () => {
    if (Panier.estVide()) return;

    UI.toggleSpinner(true);
    try {
        const commande = await API.soumettreCommande(Panier.versPayload());
        UI.afficherRecu(commande);
        Panier.viderPanier();
        UI.rafraichirPanier(onRetirer, onSupprimer);
        await chargerHistorique();
    } catch (err) {
        UI.afficherToast(`Erreur : ${err.message}`, 'erreur');
        console.error(err);
    } finally {
        UI.toggleSpinner(false);
    }
});

// ── Bouton Vider ──────────────────────────────────────────────────────────────

document.getElementById('btn-vider')?.addEventListener('click', () => {
    Panier.viderPanier();
    UI.rafraichirPanier(onRetirer, onSupprimer);
});

// ── Historique ────────────────────────────────────────────────────────────────

async function chargerHistorique() {
    try {
        const commandes = await API.fetchHistorique();
        UI.afficherHistorique(commandes);
    } catch {
        // Silencieux — l'historique est secondaire
    }
}

// ── Onglets ───────────────────────────────────────────────────────────────────

document.querySelectorAll('.onglet-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const cible = btn.dataset.onglet;
        document.querySelectorAll('.onglet-btn').forEach(b => b.classList.remove('actif'));
        document.querySelectorAll('.onglet-panel').forEach(p => p.classList.remove('actif'));
        btn.classList.add('actif');
        document.getElementById(`panel-${cible}`)?.classList.add('actif');

        if (cible === 'historique') chargerHistorique();
    });
});

// ── Démarrage ─────────────────────────────────────────────────────────────────

init();
