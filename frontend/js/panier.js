// ============================================================
//  panier.js — Logique du panier (state en mémoire)
//  Ce module ne touche jamais au DOM.
// ============================================================

/** @type {Array<{idProduit:number, nom:string, prix:number, quantite:number}>} */
let _items = [];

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
    // Les prix de l'API ont deux décimales. Calculer en cents entiers évite
    // les erreurs d'arrondi des nombres flottants (ex. 0,70 $ → TPS 0,04 $).
    const sousTotalCents = _items.reduce(
        (acc, i) => acc + Math.round(i.prix * 100) * i.quantite, 0
    );
    // 5 % = 1/20 et 9,975 % = 399/4000. Les montants sont positifs :
    // ajouter la moitié du dénominateur reproduit l'arrondi AwayFromZero du C#.
    const tpsCents = Math.floor((sousTotalCents + 10) / 20);
    const tvqCents = Math.floor((sousTotalCents * 399 + 2000) / 4000);

    return {
        sousTotal: sousTotalCents / 100,
        tps: tpsCents / 100,
        tvq: tvqCents / 100,
        total: (sousTotalCents + tpsCents + tvqCents) / 100
    };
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
