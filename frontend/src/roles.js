// le domaine de l'email indique le rôle du compte
export const domaines = { CLIENT: '@gmail.com', ADMIN: '@admin.com', LIVREUR: '@boutique.tn', ARTISAN: '@artisan.tn' }
export const nomRole = { CLIENT: 'Client', ADMIN: 'Administrateur', LIVREUR: 'Livreur', ARTISAN: 'Artisan' }

export const roleDuMail = (email) => Object.keys(domaines)
  .find((r) => String(email ?? '').trim().toLowerCase().endsWith(domaines[r])) ?? ''
