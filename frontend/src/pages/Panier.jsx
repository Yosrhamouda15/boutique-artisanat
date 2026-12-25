import { useState } from 'react'
import { api } from '../api'
import { useData } from '../useData'
import { useShop } from '../shop'

export default function Panier() {
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const { clientId, setClientId, refreshCart } = useShop()
  const [produitId, setProduitId] = useState('')
  const [quantite, setQuantite] = useState(1)
  const [clients] = useData('/clients', setError)
  const [produits, reloadProduits] = useData('/produits', setError)
  const url = clientId ? `/clients/${clientId}/panier` : null
  const [lignes, reload] = useData(url, setError)
  const total = lignes.reduce((s, l) => s + l.produit.prix * l.quantite, 0)

  async function run(action, ok = '') {
    try {
      await action()
      setError('')
      setMessage(ok)
      reload()
      reloadProduits()
      refreshCart()
    } catch (e) { setError(e.message); setMessage(''); reload() }
  }

  function add(e) {
    e.preventDefault()
    run(() => api(url, 'POST', { produit: { id: Number(produitId) }, quantite: Number(quantite) }))
  }

  return (
    <>
      <h1>Panier</h1>
      {error && <p className="error">{error}</p>}
      {message && <p className="ok">{message}</p>}
      <label>
        Client
        <select value={clientId} onChange={(e) => { setClientId(e.target.value); setMessage('') }}>
          <option value="">Choisir…</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
        </select>
      </label>
      {clientId && (
        <>
          <form onSubmit={add}>
            <label>
              Produit
              <select required value={produitId} onChange={(e) => setProduitId(e.target.value)}>
                <option value="">Choisir…</option>
                {produits.map((p) => (
                  <option key={p.id} value={p.id}>{p.nom} ({p.prix} DT, stock {p.stock})</option>
                ))}
              </select>
            </label>
            <label>
              Quantité
              <input type="number" min="1" required value={quantite} onChange={(e) => setQuantite(e.target.value)} />
            </label>
            <button>Ajouter au panier</button>
          </form>
          <table>
            <thead><tr><th>Produit</th><th>Prix</th><th>Quantité</th><th>Actions</th></tr></thead>
            <tbody>
              {lignes.map((l) => (
                <tr key={l.id}>
                  <td>{l.produit.nom}</td>
                  <td>{l.produit.prix} DT</td>
                  <td>
                    <button disabled={l.quantite <= 1}
                      onClick={() => run(() => api(`${url}/${l.id}?quantite=${l.quantite - 1}`, 'PUT'))}>−</button>
                    {' '}{l.quantite}{' '}
                    <button onClick={() => run(() => api(`${url}/${l.id}?quantite=${l.quantite + 1}`, 'PUT'))}>+</button>
                  </td>
                  <td><button onClick={() => run(() => api(`${url}/${l.id}`, 'DELETE'))}>Retirer</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p><strong>Total : {total.toFixed(2)} DT</strong></p>
          <button disabled={!lignes.length}
            onClick={() => run(() => api(`/clients/${clientId}/commandes`, 'POST'), 'Commande passée')}>
            Passer la commande
          </button>
        </>
      )}
    </>
  )
}
