// ============================================================
//  api.js — Communication avec le back-end C#
//  Toutes les fonctions fetch sont ici. Le reste du code
//  ne connaît pas les URLs ni le format JSON.
// ============================================================

const BASE_URL = 'http://localhost:5000/api';

/**
 * Récupère tous les produits actifs depuis l'API.
 * @returns {Promise<Array>} Liste des produits
 */
export async function fetchProduits() {
    const res = await fetch(`${BASE_URL}/produits`);
    if (!res.ok) throw new Error(`Erreur chargement produits : ${res.status}`);
    return res.json();
}

/**
 * Envoie le panier au back-end pour créer une commande.
 * @param {Array<{idProduit: number, quantite: number}>} lignes
 * @returns {Promise<Object>} CommandeResponseDto complet avec taxes
 */
export async function soumettreCommande(lignes) {
    const res = await fetch(`${BASE_URL}/commandes`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ lignes })
    });
    if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || `Erreur ${res.status}`);
    }
    return res.json();
}

/**
 * Récupère l'historique des 50 dernières commandes.
 * @returns {Promise<Array>}
 */
export async function fetchHistorique() {
    const res = await fetch(`${BASE_URL}/commandes`);
    if (!res.ok) throw new Error(`Erreur chargement historique : ${res.status}`);
    return res.json();
}
