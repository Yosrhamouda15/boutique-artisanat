import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useData } from '../useData'
import { useShop } from '../shop'
import { Jasmin, Objet } from '../Decor'
import Porte from '../Porte'

const regions = [
  { ville: 'Nabeul', art: 'la poterie émaillée', texte: 'Jarres et assiettes aux bleus, verts et jaunes du Cap Bon.' },
  { ville: 'Kairouan', art: 'le tapis', texte: 'Des tapis noués et tissés à la main, transmis de mère en fille.' },
  { ville: 'Sejnane', art: 'la poterie des femmes', texte: 'Un savoir-faire modelé sans tour, inscrit au patrimoine de l’UNESCO.' },
  { ville: 'Guellala', art: 'l’argile de Djerba', texte: 'Le village des potiers, au sud de l’île.' },
  { ville: 'Mahdia', art: 'le tissage de la soie', texte: 'Des étoffes fines portées lors des fêtes.' },
]

export default function Boutique() {
  const { user, clientId, notify, refreshCart } = useShop()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState('')
  const [produits, reloadProduits] = useData('/produits', setError)
  const [avis] = useData('/avis', setError)
  const [recherche, setRecherche] = useState('')
  const [categorie, setCategorie] = useState('Tout')
  const [tri, setTri] = useState('nom')
  const [region, setRegion] = useState(0)

  useEffect(() => {
    reloadProduits()
  }, [location.pathname, reloadProduits])

  const categories = ['Tout', ...new Set(produits.map((p) => p.categorie.nom))]
  const visibles = produits
    .filter((p) => categorie === 'Tout' || p.categorie.nom === categorie)
    .filter((p) => `${p.nom} ${p.artisan.nom}`.toLowerCase().includes(recherche.toLowerCase()))
    .sort((a, b) => (tri === 'nom' ? a.nom.localeCompare(b.nom) : tri === 'prix' ? a.prix - b.prix : b.prix - a.prix))

  const note = (id) => {
    const l = avis.filter((a) => a.produit.id === id)
    return l.length ? l.reduce((s, a) => s + a.note, 0) / l.length : 0
  }

  async function ajouter(p) {
    if (!clientId) {
      notify('Connectez-vous pour ajouter au panier', true)
      return navigate('/connexion')
    }
    try {
      await api(`/clients/${clientId}/panier`, 'POST', { produit: { id: p.id }, quantite: 1 })
      notify(`${p.nom} ajouté au panier`)
      refreshCart()
    } catch (e) { notify(e.message, true) }
  }

  // la carte suit la souris
  function pencher(e) {
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    e.currentTarget.style.transform = `perspective(700px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-6px)`
  }

  return (
    <>
      <header className="hero">
        <Jasmin />
        <div className="accroche">
          <p className="surtitre">Artisanat tunisien</p>
          <h1>L’âme de la Tunisie,<br /><em>façonnée à la main.</em></h1>
          <p>Poterie, tapis, vannerie et argent : le patrimoine de nos artisans arrive chez vous.</p>
          <a className="btn clair" href="#vitrine">Découvrir la boutique</a>
          <p className="indice">Cliquez sur la porte pour l’ouvrir ou la fermer →</p>
        </div>
        <Porte />
      </header>

      <div className="frise" aria-hidden="true">
        <div>{'Nabeul ✦ Kairouan ✦ Sejnane ✦ Guellala ✦ Mahdia ✦ Sidi Bou Saïd ✦ '.repeat(4)}</div>
      </div>

      <div className="regions">
        <h2>Voyage à travers les métiers</h2>
        <div className="villes">
          {regions.map((r, i) => (
            <button key={r.ville} className={i === region ? 'puce actif' : 'puce'} onClick={() => setRegion(i)}>{r.ville}</button>
          ))}
        </div>
        <p className="recit" key={region}><strong>{regions[region].ville}, {regions[region].art}.</strong> {regions[region].texte}</p>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="filtres" id="vitrine">
        {categories.map((c) => (
          <button key={c} className={c === categorie ? 'puce actif' : 'puce'} onClick={() => setCategorie(c)}>{c}</button>
        ))}
        <input placeholder="Chercher un objet ou un artisan…" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
        <select value={tri} onChange={(e) => setTri(e.target.value)}>
          <option value="nom">De A à Z</option>
          <option value="prix">Prix croissant</option>
          <option value="prixDesc">Prix décroissant</option>
        </select>
      </div>

      <div className="grille">
        {visibles.map((p, i) => (
          <article className="carte" key={p.id} style={{ animationDelay: `${i * 80}ms` }}
            onMouseMove={pencher} onMouseLeave={(e) => { e.currentTarget.style.transform = '' }}>
            <div className="visuel">
              <Objet produit={p} />
              <span className="badge">{p.categorie.nom}</span>
            </div>
            <div className="corps">
              <h3>{p.nom}</h3>
              <p className="artisan">par {p.artisan.nom}{p.artisan.ville && `, ${p.artisan.ville}`}</p>
              <p>{p.description}</p>
              <p className="etoiles">
                {note(p.id) ? '★'.repeat(Math.round(note(p.id))) + '☆'.repeat(5 - Math.round(note(p.id))) : 'Pas encore d’avis'}
              </p>
              <div className="pied">
                <strong>{Number(p.prix).toFixed(2)} DT</strong>
                {(!user || user.role === 'CLIENT') && <button disabled={p.stock === 0} onClick={() => ajouter(p)}>{p.stock ? 'Ajouter au panier' : 'Épuisé'}</button>}
              </div>
              {p.stock > 0 && p.stock <= 3 && <small>Plus que {p.stock} en stock</small>}
            </div>
          </article>
        ))}
      </div>
      {!visibles.length && !error && <p>Aucun produit à afficher.</p>}
    </>
  )
}
