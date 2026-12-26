import { useState } from 'react'
import { api } from '../api'
import { useData } from '../useData'
import { useShop } from '../shop'
import { Champ, useValidation } from '../validation'

export default function Panier() {
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const { clientId, refreshCart } = useShop()
  const [produitId, setProduitId] = useState('')
  const [quantite, setQuantite] = useState(1)
  const [produits, reloadProduits] = useData('/produits', setError)
  const url = clientId ? `/clients/${clientId}/panier` : null
  const [lignes, reload] = useData(url, setError)
  const total = lignes.reduce((s, l) => s + l.produit.prix * l.quantite, 0)

  const produit = produits.find((p) => p.id === Number(produitId))
  const dansPanier = lignes.find((l) => l.produit.id === produit?.id)?.quantite || 0
  const controle = useValidation({
    produit: produit ? '' : 'Choisissez un produit',
    quantite: !/^[1-9]\d*$/.test(String(quantite)) ? 'Nombre entier, 1 ou plus'
      : produit && Number(quantite) + dansPanier > produit.stock
        ? `Stock : ${produit.stock}, dont ${dansPanier} déjà au panier` : '',
  })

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
    if (!controle.valide) return
    run(() => api(url, 'POST', { produit: { id: Number(produitId) }, quantite: Number(quantite) }))
  }

  return (
    <>
      <h1>Panier</h1>
      {error && <p className="error">{error}</p>}
      {message && <p className="ok">{message}</p>}
      {clientId && (
        <>
          <form onSubmit={add} noValidate>
            <Champ label="Produit" erreur={controle.erreur('produit')}>
              <select value={produitId} onChange={(e) => { setProduitId(e.target.value); controle.toucher('produit'); controle.toucher('quantite') }}>
                <option value="">Choisir…</option>
                {produits.map((p) => (
                  <option key={p.id} value={p.id}>{p.nom} ({p.prix} DT, stock {p.stock})</option>
                ))}
              </select>
            </Champ>
            <Champ label="Quantité" erreur={controle.erreur('quantite')}>
              <input inputMode="numeric" value={quantite}
                onChange={(e) => { setQuantite(e.target.value); controle.toucher('quantite') }} />
            </Champ>
            <button disabled={!controle.valide}>Ajouter au panier</button>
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
                    <button disabled={l.quantite >= l.produit.stock}
                      onClick={() => run(() => api(`${url}/${l.id}?quantite=${l.quantite + 1}`, 'PUT'))}>+</button>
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
