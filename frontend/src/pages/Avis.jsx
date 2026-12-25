import { useState } from 'react'
import { api } from '../api'
import { useData } from '../useData'

const vide = { clientId: '', produitId: '', note: 5, commentaire: '' }

export default function Avis() {
  const [error, setError] = useState('')
  const [avis, reload] = useData('/avis', setError)
  const [clients] = useData('/clients', setError)
  const [produits] = useData('/produits', setError)
  const [form, setForm] = useState(vide)
  const [editId, setEditId] = useState(null)
  const champ = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) })
  const reset = () => { setForm(vide); setEditId(null) }

  async function run(action) {
    try {
      await action()
      setError('')
      reset()
      reload()
    } catch (e) { setError(e.message) }
  }

  function save(e) {
    e.preventDefault()
    const body = {
      client: { id: Number(form.clientId) },
      produit: { id: Number(form.produitId) },
      note: Number(form.note),
      commentaire: form.commentaire,
    }
    run(() => api(editId ? `/avis/${editId}` : '/avis', editId ? 'PUT' : 'POST', body))
  }

  function edit(a) {
    setForm({ clientId: a.client.id, produitId: a.produit.id, note: a.note, commentaire: a.commentaire || '' })
    setEditId(a.id)
  }

  return (
    <>
      <h1>Avis clients</h1>
      {error && <p className="error">{error}</p>}
      <form onSubmit={save}>
        <label>Client
          <select required disabled={!!editId} {...champ('clientId')}>
            <option value="">Choisir…</option>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
          </select>
        </label>
        <label>Produit
          <select required disabled={!!editId} {...champ('produitId')}>
            <option value="">Choisir…</option>
            {produits.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}
          </select>
        </label>
        <label>Note
          <span className="choix">
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} aria-label={`${n} sur 5`} className={n <= form.note ? 'on' : ''}
                onClick={() => setForm({ ...form, note: n })}>★</button>
            ))}
          </span>
        </label>
        <label>Commentaire<input {...champ('commentaire')} /></label>
        <button>{editId ? 'Modifier' : 'Publier'}</button>
        {editId && <button type="button" onClick={reset}>Annuler</button>}
      </form>
      <table>
        <thead><tr><th>Client</th><th>Produit</th><th>Note</th><th>Commentaire</th><th>Actions</th></tr></thead>
        <tbody>
          {avis.map((a) => (
            <tr key={a.id}>
              <td>{a.client.nom}</td><td>{a.produit.nom}</td><td className="etoiles">{'★'.repeat(a.note)}{'☆'.repeat(5 - a.note)}</td><td>{a.commentaire}</td>
              <td>
                <button onClick={() => edit(a)}>Modifier</button>
                <button onClick={() => window.confirm('Supprimer cet avis ?') &&
                  run(() => api(`/avis/${a.id}`, 'DELETE'))}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
