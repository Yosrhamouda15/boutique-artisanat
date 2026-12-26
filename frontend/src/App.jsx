import { useCallback, useEffect, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { api } from './api'
import { Shop } from './shop'
import { nomRole, roleDuMail } from './roles'
import Boutique from './pages/Boutique'
import Crud from './pages/Crud'
import Panier from './pages/Panier'
import Commandes from './pages/Commandes'
import Avis from './pages/Avis'
import Connexion from './pages/Connexion'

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
      { name: 'role', label: 'Rôle', deduit: (f) => roleDuMail(f.email), afficher: (r) => nomRole[r] },
      { name: 'motDePasse', label: 'Mot de passe', type: 'password', secret: true, regle: 'motDePasse' },
      { name: 'telephone', label: 'Téléphone', regle: 'mobile', si: (f) => !['', 'ADMIN'].includes(roleDuMail(f.email)) },
      { name: 'adresse', label: 'Adresse', regle: 'adresse', si: (f) => roleDuMail(f.email) === 'CLIENT', absent: true },
      { name: 'ville', label: 'Ville / zone', regle: 'villeObligatoire', si: (f) => ['LIVREUR', 'ARTISAN'].includes(roleDuMail(f.email)) },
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
    return [{
      ...page('/produits'), title: 'Mes produits',
      filtre: (p) => p.artisan.id === user.artisan.id,
      fixe: { artisan: user.artisan.id },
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
  const pages = pagesDuRole(user)
  const avis = user && user.role !== 'LIVREUR'
  const clientId = user?.role === 'CLIENT' ? user.client.id : ''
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
    try {
      if (u) localStorage.setItem('compte', JSON.stringify(u))
      else localStorage.removeItem('compte')
    } catch { /* stockage indisponible */ }
  }, [])

  // recharge le compteur du panier à chaque changement de page
  useEffect(() => { refreshCart() }, [refreshCart, pathname])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(t)
  }, [toast])

  return (
    <Shop.Provider value={{ user, clientId, connecter, notify, refreshCart }}>
      <nav>
        <NavLink to="/" className="logo">✦ Maison&nbsp;<em>de l’Artisan</em></NavLink>
        <NavLink to="/" end>Boutique</NavLink>
        {pages.map((p) => <NavLink key={p.path} to={p.path}>{p.title}</NavLink>)}
        {user && <NavLink to="/commandes">{menuCommandes[user.role]}</NavLink>}
        {avis && <NavLink to="/avis">Avis</NavLink>}
        <span className="compte">
          {user ? (
            <>
              {user.nom} <small>{user.role}</small>
              <button onClick={() => connecter(null)}>Déconnexion</button>
            </>
          ) : <NavLink to="/connexion">Se connecter</NavLink>}
        </span>
        {clientId && <NavLink to="/panier" className="panier">Panier <b key={nb}>{nb}</b></NavLink>}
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
