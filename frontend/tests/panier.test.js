import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import * as Panier from '../js/panier.js';

const produit = (idProduit, prix, nom = 'Article de test') => ({ idProduit, prix, nom });

beforeEach(() => Panier.viderPanier());

test('un panier vide a un total de zéro', () => {
    assert.equal(Panier.estVide(), true);
    assert.deepEqual(Panier.calculerTotaux(), { sousTotal: 0, tps: 0, tvq: 0, total: 0 });
});

test('ajouter deux fois un produit augmente sa quantité', () => {
    const article = produit(1, 9.99);
    Panier.ajouterArticle(article);
    Panier.ajouterArticle(article);
    assert.equal(Panier.obtenirItems()[0].quantite, 2);
    assert.deepEqual(Panier.calculerTotaux(), { sousTotal: 19.98, tps: 1, tvq: 1.99, total: 22.97 });
});

test('la TPS à un demi-cent est arrondie vers le haut', () => {
    Panier.ajouterArticle(produit(1, 0.70));
    assert.deepEqual(Panier.calculerTotaux(), { sousTotal: 0.70, tps: 0.04, tvq: 0.07, total: 0.81 });
    Panier.viderPanier();
    Panier.ajouterArticle(produit(2, 2.90));
    assert.deepEqual(Panier.calculerTotaux(), { sousTotal: 2.90, tps: 0.15, tvq: 0.29, total: 3.34 });
});

test('la TVQ à un demi-cent est arrondie vers le haut', () => {
    Panier.ajouterArticle(produit(1, 20));
    assert.deepEqual(Panier.calculerTotaux(), { sousTotal: 20, tps: 1, tvq: 2, total: 23 });
});

test('les quantités et le retrait des articles restent cohérents', () => {
    Panier.ajouterArticle(produit(1, 9.99));
    Panier.ajouterArticle(produit(1, 9.99));
    Panier.ajouterArticle(produit(2, 3.49));
    Panier.retirerArticle(1);
    assert.equal(Panier.obtenirItems().find(p => p.idProduit === 1).quantite, 1);
    Panier.retirerArticle(1);
    assert.equal(Panier.obtenirItems().length, 1);
    Panier.supprimerArticle(2);
    assert.equal(Panier.estVide(), true);
});

test('le total additionne les montants en cents sans artefacts flottants', () => {
    Panier.ajouterArticle(produit(1, 0.10));
    Panier.ajouterArticle(produit(2, 0.20));
    assert.deepEqual(Panier.calculerTotaux(), { sousTotal: 0.30, tps: 0.02, tvq: 0.03, total: 0.35 });
});

test('le payload ne transmet ni les prix ni les totaux du client', () => {
    Panier.ajouterArticle(produit(1, 9.99));
    assert.deepEqual(Panier.versPayload(), [{ idProduit: 1, quantite: 1 }]);
});

test('la lecture du panier retourne des copies', () => {
    Panier.ajouterArticle(produit(1, 9.99));
    const lecture = Panier.obtenirItems();
    lecture[0].quantite = 999;
    assert.equal(Panier.obtenirItems()[0].quantite, 1);
});
