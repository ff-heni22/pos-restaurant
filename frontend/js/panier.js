// ============================================================
//  panier.js — Logique du panier (state en mémoire)
//  Ce module ne touche jamais au DOM.
// ============================================================

/** @type {Array<{idProduit:number, nom:string, prix:number, quantite:number}>} */
let _items = [];

const TPS = 0.05;
const TVQ = 0.09975;

/**
 * Ajoute un produit au panier ou incrémente sa quantité.
 */
export function ajouterArticle(produit) {
    const existant = _items.find(i => i.idProduit === produit.idProduit);
    if (existant) {
        existant.quantite++;
    } else {
        _items.push({ ...produit, quantite: 1 });
    }
}

/**
 * Réduit la quantité de 1. Supprime l'article si quantité atteint 0.
 */
export function retirerArticle(idProduit) {
    const idx = _items.findIndex(i => i.idProduit === idProduit);
    if (idx === -1) return;
    _items[idx].quantite--;
    if (_items[idx].quantite <= 0) _items.splice(idx, 1);
}

/**
 * Supprime complètement un article du panier.
 */
export function supprimerArticle(idProduit) {
    _items = _items.filter(i => i.idProduit !== idProduit);
}

/**
 * Vide entièrement le panier.
 */
export function viderPanier() {
    _items = [];
}

/**
 * Retourne une copie des articles (immutabilité).
 */
export function obtenirItems() {
    return _items.map(i => ({ ...i }));
}

/**
 * Calcule les totaux côté client (pour affichage temps réel).
 * Le back-end recalcule tout — ces valeurs sont seulement pour l'UI.
 */
export function calculerTotaux() {
    const sousTotal = _items.reduce((acc, i) => acc + i.prix * i.quantite, 0);
    const tps       = Math.round(sousTotal * TPS * 100) / 100;
    const tvq       = Math.round(sousTotal * TVQ * 100) / 100;
    const total     = sousTotal + tps + tvq;
    return { sousTotal, tps, tvq, total };
}

/**
 * Prépare le payload à envoyer au back-end.
 */
export function versPayload() {
    return _items.map(i => ({ idProduit: i.idProduit, quantite: i.quantite }));
}

export function estVide() {
    return _items.length === 0;
}
