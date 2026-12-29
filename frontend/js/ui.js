// ============================================================
//  ui.js — Manipulation du DOM
//  Ce module ne fait que mettre à jour l'interface.
//  Il ne contient aucune logique métier.
// ============================================================

import * as Panier from './panier.js';
import { obtenirPhoto } from './photos.js';

const fmt = new Intl.NumberFormat('fr-CA', { style: 'currency', currency: 'CAD' });

// ── Références DOM ────────────────────────────────────────────────────────────
const grilleProduits  = document.getElementById('grille-produits');
const listePanier     = document.getElementById('liste-panier');
const elSousTotal     = document.getElementById('val-sous-total');
const elTPS           = document.getElementById('val-tps');
const elTVQ           = document.getElementById('val-tvq');
const elTotal         = document.getElementById('val-total');
const btnCommander    = document.getElementById('btn-commander');
const btnVider        = document.getElementById('btn-vider');
const modalRecu       = document.getElementById('modal-recu');
const recuContenu     = document.getElementById('recu-contenu');
const btnFermerModal  = document.getElementById('btn-fermer-modal');
const toast           = document.getElementById('toast');
const listeHistorique = document.getElementById('liste-historique');
const spinner         = document.getElementById('spinner');

// ── Produits ──────────────────────────────────────────────────────────────────

/**
 * Affiche la grille de produits groupés par catégorie.
 */
export function afficherProduits(produits, onAjouter) {
    if (!grilleProduits) return;
    grilleProduits.innerHTML = '';

    const categories = [...new Set(produits.map(p => p.categorie))];

    categories.forEach(cat => {
        const section = document.createElement('section');
        section.className = 'categorie-section';
        section.innerHTML = `<h2 class="categorie-titre">${cat}</h2>`;

        const grille = document.createElement('div');
        grille.className = 'produits-grille';

        produits.filter(p => p.categorie === cat).forEach(p => {
            const carte = document.createElement('button');
            carte.className = 'carte-produit';
            carte.setAttribute('aria-label', `Ajouter ${p.nom} au panier`);
            carte.innerHTML = `
                <span class="produit-nom">${p.nom}</span>
                <span class="produit-desc">${p.description ?? ''}</span>
                <span class="produit-prix">${fmt.format(p.prix)}</span>
                <span class="ajouter-badge">+ Ajouter</span>`;
            const photo = obtenirPhoto(p.nom);
            if (photo) {
                const image = document.createElement('img');
                image.className = 'produit-photo';
                if (p.categorie === 'Boisson') image.classList.add('produit-photo-boisson');
                image.alt = ''; // Le nom du produit est déjà fourni par la carte.
                image.loading = 'lazy';
                image.decoding = 'async';
                image.addEventListener('error', () => {
                    image.remove();
                    carte.classList.remove('avec-photo');
                }, { once: true });
                image.src = photo;
                carte.classList.add('avec-photo');
                carte.prepend(image);
            }
            carte.addEventListener('click', () => {
                onAjouter({ idProduit: p.idProduit, nom: p.nom, prix: p.prix });
                carte.classList.add('pulse');
                setTimeout(() => carte.classList.remove('pulse'), 300);
            });
            grille.appendChild(carte);
        });

        section.appendChild(grille);
        grilleProduits.appendChild(section);
    });
}

// ── Panier ────────────────────────────────────────────────────────────────────

/**
 * Re-rend le panier complet à partir du state.
 */
export function rafraichirPanier(onRetirer, onSupprimer) {
    if (!listePanier) return;
    const items = Panier.obtenirItems();
    listePanier.innerHTML = '';

    if (items.length === 0) {
        listePanier.innerHTML = '<li class="panier-vide">Panier vide</li>';
    } else {
        items.forEach(item => {
            const li = document.createElement('li');
            li.className = 'panier-item';
            li.innerHTML = `
                <div class="item-info">
                    <span class="item-nom">${item.nom}</span>
                    <span class="item-prix">${fmt.format(item.prix * item.quantite)}</span>
                </div>
                <div class="item-controles">
                    <button class="btn-qte" data-action="retirer" aria-label="Retirer un ${item.nom}">−</button>
                    <span class="item-qte">${item.quantite}</span>
                    <button class="btn-qte" data-action="ajouter" aria-label="Ajouter un ${item.nom}">+</button>
                    <button class="btn-suppr" data-action="supprimer" aria-label="Supprimer ${item.nom}">×</button>
                </div>`;

            li.querySelector('[data-action="retirer"]').addEventListener('click', () => onRetirer(item.idProduit));
            li.querySelector('[data-action="ajouter"]').addEventListener('click', () => {
                Panier.ajouterArticle(item);
                rafraichirPanier(onRetirer, onSupprimer);
                rafraichirTotaux();
            });
            li.querySelector('[data-action="supprimer"]').addEventListener('click', () => onSupprimer(item.idProduit));
            listePanier.appendChild(li);
        });
    }

    rafraichirTotaux();
    if (btnCommander) btnCommander.disabled = items.length === 0;
}

export function rafraichirTotaux() {
    const { sousTotal, tps, tvq, total } = Panier.calculerTotaux();
    if (elSousTotal) elSousTotal.textContent = fmt.format(sousTotal);
    if (elTPS)       elTPS.textContent       = fmt.format(tps);
    if (elTVQ)       elTVQ.textContent       = fmt.format(tvq);
    if (elTotal)     elTotal.textContent     = fmt.format(total);
}

// ── Modal reçu ────────────────────────────────────────────────────────────────

export function afficherRecu(commande) {
    if (!modalRecu || !recuContenu) return;
    const f = fmt.format.bind(fmt);
    const date = new Date(commande.dateCommande).toLocaleString('fr-CA');

    recuContenu.innerHTML = `
        <div class="recu-header">
            <p class="recu-logo">POS Restaurant</p>
            <p class="recu-num">Commande #${commande.idCommande}</p>
            <p class="recu-date">${date}</p>
        </div>
        <ul class="recu-lignes">
            ${commande.lignes.map(l => `
                <li>
                    <span>${l.quantite}× ${l.nomProduit}</span>
                    <span>${f(l.sousTotalLigne)}</span>
                </li>`).join('')}
        </ul>
        <div class="recu-totaux">
            <div class="recu-ligne"><span>Sous-total</span><span>${f(commande.sousTotal)}</span></div>
            <div class="recu-ligne"><span>TPS (5%)</span><span>${f(commande.tps)}</span></div>
            <div class="recu-ligne"><span>TVQ (9,975%)</span><span>${f(commande.tvq)}</span></div>
            <div class="recu-ligne recu-total"><span>TOTAL</span><span>${f(commande.totalFinal)}</span></div>
        </div>
        <p class="recu-merci">Merci et bonne dégustation !</p>`;

    modalRecu.classList.add('visible');
}

export function fermerModal() {
    if (modalRecu) modalRecu.classList.remove('visible');
}

if (btnFermerModal) btnFermerModal.addEventListener('click', fermerModal);
if (modalRecu) modalRecu.addEventListener('click', e => { if (e.target === modalRecu) fermerModal(); });

// ── Historique ────────────────────────────────────────────────────────────────

export function afficherHistorique(commandes) {
    if (!listeHistorique) return;
    listeHistorique.innerHTML = '';
    if (commandes.length === 0) {
        listeHistorique.innerHTML = '<p class="historique-vide">Aucune commande enregistrée.</p>';
        return;
    }
    commandes.forEach(c => {
        const div = document.createElement('div');
        div.className = 'historique-item';
        div.innerHTML = `
            <span class="hist-id">#${c.idCommande}</span>
            <span class="hist-date">${new Date(c.dateCommande).toLocaleString('fr-CA')}</span>
            <span class="hist-total">${fmt.format(c.totalFinal)}</span>
            <span class="hist-statut">${c.statut}</span>`;
        listeHistorique.appendChild(div);
    });
}

// ── Toast ─────────────────────────────────────────────────────────────────────

export function afficherToast(message, type = 'info') {
    if (!toast) return;
    toast.textContent = message;
    toast.className = `toast toast-${type} visible`;
    setTimeout(() => toast.classList.remove('visible'), 3000);
}

// ── Spinner ───────────────────────────────────────────────────────────────────

export function toggleSpinner(visible) {
    if (spinner) spinner.classList.toggle('visible', visible);
}
