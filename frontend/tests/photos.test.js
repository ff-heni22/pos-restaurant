import test from 'node:test';
import assert from 'node:assert/strict';
import { obtenirPhoto } from '../js/photos.js';

test('les onze produits du menu ont leur photo locale', () => {
    const produits = [
        ['Sandwich Croustillant','sandwich'], ['Seau Familial 8 morceaux','poulet'],
        ['Burger Double','burger'], ['Poutine Classique','poutine'],
        ['Frites Moyennes','frites'], ['Salade Coleslaw','coleslaw'], ['Pepsi Moyen','cola'],
        ['Limonade Maison','limonade'], ['Lait Frappé Vanille','lait-frappe'],
        ['Gâteau au Fromage NY','gateau'], ['Biscuit Maison','biscuit'],
    ];
    for (const [nom, fichier] of produits) assert.equal(obtenirPhoto(nom), `images/${fichier}.jpg`);
});

test('les anciens libellés mal encodés et les différences de casse sont pris en charge', () => {
    assert.equal(obtenirPhoto('Lait Frapp?? Vanille'), 'images/lait-frappe.jpg');
    assert.equal(obtenirPhoto('G??teau au Fromage NY'), 'images/gateau.jpg');
    assert.equal(obtenirPhoto('  FRITES MOYENNES '), 'images/frites.jpg');
});

test('un produit inconnu ne reçoit pas une photo trompeuse', () => {
    assert.equal(obtenirPhoto('Nouveau produit'), null);
    assert.equal(obtenirPhoto(null), null);
    assert.equal(obtenirPhoto('__proto__'), null);
});
