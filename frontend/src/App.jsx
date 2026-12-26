import { useCallback, useEffect, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { api } from './api'
import { Shop } from './shop'
import Boutique from './pages/Boutique'
import Crud from './pages/Crud'
import Panier from './pages/Panier'
import Commandes from './pages/Commandes'
import Avis from './pages/Avis'
import Connexion from './pages/Connexion'
import { nomRole } from './roles'

const crudPages = [
  {
    path: '/produits', title: 'Produits', url: '/produits',
    fields: [
      { name: 'nom', label: 'Nom', regle: 'titre' },
      { name: 'description', label: 'Description', regle: 'court' },
      { name: 'prix', label: 'Prix (DT)', type: 'number', regle: 'prix' },
      { name: 'stock', label: 'Stock', type: 'number', regle: 'stock' },
      { name: 'categorie', label: 'Catégorie', ref: '/categories', regle: 'requis' },
      { name: 'artisan', label: 'Artisan', ref: '/artisans', regle: 'requis' },
      { name: 'imageUrl', label: 'Image de l’article', champFichier: true, absent: true, regle: 'court' },
    ],
  },
  {
    path: '/categories', title: 'Catégories', url: '/categories',
    fields: [
      { name: 'nom', label: 'Nom', regle: 'titre', unique: true },
      { name: 'description', label: 'Description', regle: 'court' },
    ],
  },
  {
    path: '/artisans', title: 'Artisans', url: '/artisans',
    fields: [
      { name: 'nom', label: 'Nom', regle: 'personne' },
      { name: 'email', label: 'Email', regle: 'email', unique: true },
      { name: 'telephone', label: 'Téléphone', regle: 'telephone' },
      { name: 'ville', label: 'Ville', regle: 'ville' },
    ],
  },
  {
    path: '/clients', title: 'Clients', url: '/clients',
    fields: [
      { name: 'nom', label: 'Nom', regle: 'personne' },
      { name: 'email', label: 'Email', regle: 'email', unique: true },
      { name: 'telephone', label: 'Téléphone', regle: 'telephone' },
      { name: 'adresse', label: 'Adresse', regle: 'adresse' },
    ],
  },
  {
    path: '/utilisateurs', title: 'Utilisateurs', url: '/utilisateurs',
    fields: [
      { name: 'nom', label: 'Nom', regle: 'personne' },
      { name: 'email', label: 'Email', regle: 'compte', unique: true },
      { name: 'role', label: 'Rôle', choices: ['CLIENT', 'ADMIN', 'LIVREUR', 'ARTISAN'], afficher: (r) => nomRole[r], regle: 'requis' },
      { name: 'motDePasse', label: 'Mot de passe', type: 'password', secret: true, regle: 'motDePasse' },
      { name: 'telephone', label: 'Téléphone', regle: 'mobile', si: (f) => !['', 'ADMIN'].includes(f.role) },
      { name: 'adresse', label: 'Adresse', regle: 'adresse', si: (f) => f.role === 'CLIENT', absent: true },
      { name: 'ville', label: 'Ville / zone', regle: 'villeObligatoire', si: (f) => ['LIVREUR', 'ARTISAN'].includes(f.role) },
    ],
  },
]

const page = (path) => crudPages.find((p) => p.path === path)

// chaque rôle a ses propres pages
function pagesDuRole(user) {
  if (user?.role === 'ADMIN') {
    return [
      { ...page('/produits'), title: 'Articles', lecture: true },
      { ...page('/clients'), lecture: true },
      page('/categories'), page('/artisans'), page('/utilisateurs'),
    ]
  }
  if (user?.role === 'ARTISAN') {
    const artisanId = user.artisan?.id
    if (!artisanId) return []
    return [{
      ...page('/produits'), title: 'Mes produits',
      filtre: (p) => p.artisan?.id === artisanId,
      fixe: { artisan: artisanId },
    }]
  }
  return []
}

const menuCommandes = { ADMIN: 'Commandes', CLIENT: 'Mes commandes', ARTISAN: 'Mes ventes', LIVREUR: 'Livraisons' }

// utilisateur mémorisé dans le navigateur
function lireUser() {
  try { return JSON.parse(localStorage.getItem('compte')) } catch { return null }
}

export default function App() {
  const [user, setUser] = useState(lireUser)
  const [menuOuvert, setMenuOuvert] = useState(false)
  const pages = pagesDuRole(user)
  const avis = user && user.role !== 'LIVREUR'
  const clientId = user?.role === 'CLIENT' ? (user.client?.id ?? '') : ''
  const [nb, setNb] = useState(0)
  const [toast, setToast] = useState(null)
  const { pathname, key: visite } = useLocation()

  const notify = useCallback((texte, erreur = false) => setToast({ texte, erreur, cle: Date.now() }), [])

  const refreshCart = useCallback(() => {
    if (!clientId) return setNb(0)
    api(`/clients/${clientId}/panier`)
      .then((l) => setNb(l.reduce((s, x) => s + x.quantite, 0)))
      .catch(() => setNb(0))
  }, [clientId])

  const connecter = useCallback((u) => {
    setUser(u)
    setMenuOuvert(false)
    try {
      if (u) localStorage.setItem('compte', JSON.stringify(u))
      else localStorage.removeItem('compte')
    } catch { /* stockage indisponible */ }
  }, [])

  // recharge le compteur du panier à chaque changement de page
  useEffect(() => { refreshCart() }, [refreshCart, pathname])
  useEffect(() => { setMenuOuvert(false) }, [pathname])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(t)
  }, [toast])

  const lienMenu = (to, titre, icone, fin = false) => (
    <NavLink key={to} to={to} end={fin} className="nav-lien">
      <span className="nav-icone" aria-hidden="true">{icone}</span>
      <span>{titre}</span>
    </NavLink>
  )

  return (
    <Shop.Provider value={{ user, clientId, connecter, notify, refreshCart }}>
      <nav className="barre-navigation">
        <div className="navigation-haut">
          <NavLink to="/" className="logo" end>
            <span className="logo-marque">✦</span>
            <span className="logo-texte"><strong>Maison</strong><em>de l’Artisan</em></span>
          </NavLink>

          <button type="button" className="bouton-menu" aria-expanded={menuOuvert}
            aria-label={menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu'} onClick={() => setMenuOuvert(!menuOuvert)}>
            <span /><span /><span />
          </button>

          <div className={menuOuvert ? 'menu-navigation ouvert' : 'menu-navigation'}>
            <div className="navigation-liens">
              {lienMenu('/', 'Boutique', '◈', true)}
              {pages.map((p) => lienMenu(p.path, p.title, p.title === 'Articles' ? '▦' : p.title === 'Clients' ? '♙' : p.title === 'Catégories' ? '⌂' : p.title === 'Artisans' ? '◆' : '◎'))}
              {user && lienMenu('/commandes', menuCommandes[user.role], '▤')}
              {avis && lienMenu('/avis', 'Avis', '☆')}
              {clientId && lienMenu('/panier', 'Panier', '◫')}
            </div>

            {user ? (
              <div className="profil-utilisateur">
                <span className="avatar">{user.nom?.charAt(0)?.toUpperCase() || 'U'}</span>
                <div className="profil-texte">
                  <strong>{user.nom}</strong>
                  <small>{user.role}</small>
                </div>
                <button type="button" className="deconnexion" onClick={() => connecter(null)} title="Se déconnecter">
                  <span aria-hidden="true">↪</span><span>Déconnexion</span>
                </button>
              </div>
            ) : (
              <NavLink to="/connexion" className="connexion-nav"><span>→</span> Se connecter</NavLink>
            )}
          </div>
        </div>
      </nav>
      <main key={pathname}>
        <Routes>
          <Route path="/" element={<Boutique />} />
          <Route path="/connexion" element={<Connexion key={visite} />} />
          {pages.map((p) => (
            <Route key={p.path} path={p.path} element={<Crud key={p.path} {...p} />} />
          ))}
          {clientId && <Route path="/panier" element={<Panier />} />}
          {user && <Route path="/commandes" element={<Commandes key={user.id} />} />}
          {avis && <Route path="/avis" element={<Avis key={user.id} />} />}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {toast && <div key={toast.cle} className={toast.erreur ? 'toast ko' : 'toast'} role="status">{toast.texte}</div>}
    </Shop.Provider>
  )
}
