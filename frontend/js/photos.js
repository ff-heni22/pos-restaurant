// Photos illustratives locales. Voir images/credits.html pour les sources et licences.
const photos = new Map([
    ['sandwich croustillant', 'sandwich.jpg'],
    ['seau familial 8 morceaux', 'poulet.jpg'],
    ['burger double', 'burger.jpg'],
    ['poutine classique', 'poutine.jpg'],
    ['frites moyennes', 'frites.jpg'],
    ['salade coleslaw', 'coleslaw.jpg'],
    ['pepsi moyen', 'cola.jpg'],
    ['limonade maison', 'limonade.jpg'],
    ['lait frappe vanille', 'lait-frappe.jpg'],
    ['lait frapp vanille', 'lait-frappe.jpg'],
    ['gateau au fromage ny', 'gateau.jpg'],
    ['g teau au fromage ny', 'gateau.jpg'],
    ['biscuit maison', 'biscuit.jpg'],
]);

export function obtenirPhoto(nom) {
    const cle = String(nom ?? '').normalize('NFD')
        .replace(/\p{M}/gu, '').toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ').trim();
    const fichier = photos.get(cle);
    return fichier ? `images/${fichier}` : null;
}
