import { useCallback, useEffect, useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { api } from './api'
import { Shop } from './shop'
import Boutique from './pages/Boutique'
import Crud from './pages/Crud'
import Panier from './pages/Panier'
import Commandes from './pages/Commandes'
import Avis from './pages/Avis'

const crudPages = [
  {
    path: '/produits', title: 'Produits', url: '/produits',
    fields: [
      { name: 'nom', label: 'Nom', required: true },
      { name: 'description', label: 'Description' },
      { name: 'prix', label: 'Prix (DT)', type: 'number', required: true },
      { name: 'stock', label: 'Stock', type: 'number', required: true },
      { name: 'categorie', label: 'Catégorie', ref: '/categories', required: true },
      { name: 'artisan', label: 'Artisan', ref: '/artisans', required: true },
    ],
  },
  {
    path: '/categories', title: 'Catégories', url: '/categories',
    fields: [
      { name: 'nom', label: 'Nom', required: true },
      { name: 'description', label: 'Description' },
    ],
  },
  {
    path: '/artisans', title: 'Artisans', url: '/artisans',
    fields: [
      { name: 'nom', label: 'Nom', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'telephone', label: 'Téléphone' },
      { name: 'ville', label: 'Ville' },
    ],
  },
  {
    path: '/clients', title: 'Clients', url: '/clients',
    fields: [
      { name: 'nom', label: 'Nom', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'adresse', label: 'Adresse' },
    ],
  },
]

export default function App() {
  const [clients, setClients] = useState([])
  const [clientId, setClientId] = useState('')
  const [nb, setNb] = useState(0)
  const [toast, setToast] = useState(null)
  const { pathname } = useLocation()

  const notify = useCallback((texte, erreur = false) => setToast({ texte, erreur, cle: Date.now() }), [])

  const refreshCart = useCallback(() => {
    if (!clientId) return setNb(0)
    api(`/clients/${clientId}/panier`)
      .then((l) => setNb(l.reduce((s, x) => s + x.quantite, 0)))
      .catch(() => setNb(0))
  }, [clientId])

  // recharge la liste des clients et le compteur à chaque changement de page
  useEffect(() => { api('/clients').then(setClients).catch(() => {}) }, [pathname])
  useEffect(() => { refreshCart() }, [refreshCart, pathname])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(t)
  }, [toast])

  return (
    <Shop.Provider value={{ clientId, setClientId, notify, refreshCart }}>
      <nav>
        <NavLink to="/" className="logo">✦ Maison&nbsp;<em>de l’Artisan</em></NavLink>
        <NavLink to="/" end>Boutique</NavLink>
        {crudPages.map((p) => <NavLink key={p.path} to={p.path}>{p.title}</NavLink>)}
        <NavLink to="/commandes">Commandes</NavLink>
        <NavLink to="/avis">Avis</NavLink>
        <select className="qui" value={clientId} onChange={(e) => setClientId(e.target.value)}>
          <option value="">Qui achète ?</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
        </select>
        <NavLink to="/panier" className="panier">Panier <b key={nb}>{nb}</b></NavLink>
      </nav>
      <main key={pathname}>
        <Routes>
          <Route path="/" element={<Boutique />} />
          {crudPages.map((p) => (
            <Route key={p.path} path={p.path} element={<Crud key={p.path} {...p} />} />
          ))}
          <Route path="/panier" element={<Panier />} />
          <Route path="/commandes" element={<Commandes />} />
          <Route path="/avis" element={<Avis />} />
        </Routes>
      </main>
      {toast && <div key={toast.cle} className={toast.erreur ? 'toast ko' : 'toast'} role="status">{toast.texte}</div>}
    </Shop.Provider>
  )
}
