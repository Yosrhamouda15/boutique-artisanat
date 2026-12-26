import { useState } from 'react'
import { api } from '../api'
import { useData } from '../useData'
import Tableau from '../Tableau'
import { useShop } from '../shop'
import { Champ, regles, useValidation } from '../validation'

const vide = { produitId: '', note: 5, commentaire: '' }

export default function Avis() {
  const [error, setError] = useState('')
  const [avis, reload] = useData('/avis', setError)
  const { user, clientId } = useShop()
  const admin = user.role === 'ADMIN'
  const [produits] = useData('/produits', setError)
  const [form, setForm] = useState(vide)
  const [editId, setEditId] = useState(null)
  const controle = useValidation({
    produit: form.produitId ? (!editId && avis.some((a) => a.client.id === clientId && a.produit.id === Number(form.produitId))
      ? 'Vous avez déjà noté ce produit' : '') : 'Choisissez un produit',
    commentaire: regles.court(form.commentaire),
  })
  const reset = () => { setForm(vide); setEditId(null); controle.effacer() }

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
    if (!controle.valide) return
    const body = {
      client: { id: editId ? form.auteur : clientId },
      produit: { id: Number(form.produitId) },
      note: Number(form.note),
      commentaire: form.commentaire,
    }
    run(() => api(editId ? `/avis/${editId}` : '/avis', editId ? 'PUT' : 'POST', body))
  }

  function edit(a) {
    setForm({ auteur: a.client.id, produitId: a.produit.id, note: a.note, commentaire: a.commentaire || '' })
    setEditId(a.id)
  }

  return (
    <>
      <h1>Avis clients</h1>
      {error && <p className="error">{error}</p>}
      {user.role === 'CLIENT' && <form onSubmit={save} noValidate>
        <Champ label="Produit" erreur={controle.erreur('produit')}>
          <select disabled={!!editId} value={form.produitId} onBlur={() => controle.toucher('produit')}
            onChange={(e) => { setForm({ ...form, produitId: e.target.value }); controle.toucher('produit') }}>
            <option value="">Choisir…</option>
            {produits.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}
          </select>
        </Champ>
        <label>Note
          <span className="choix">
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} aria-label={`${n} sur 5`} className={n <= form.note ? 'on' : ''}
                onClick={() => setForm({ ...form, note: n })}>★</button>
            ))}
          </span>
        </label>
        <Champ label={`Commentaire (${form.commentaire.length}/255)`} erreur={controle.erreur('commentaire')}>
          <input value={form.commentaire}
            onChange={(e) => { setForm({ ...form, commentaire: e.target.value }); controle.toucher('commentaire') }} />
        </Champ>
        <button disabled={!controle.valide}>{editId ? 'Modifier' : 'Publier'}</button>
        {editId && <button type="button" onClick={reset}>Annuler</button>}
      </form>}
      <Tableau
        lignes={user.role === 'ARTISAN' ? avis.filter((a) => a.produit.artisan.id === user.artisan.id) : avis}
        colonnes={[
          { titre: 'Client', valeur: (a) => a.client.nom },
          { titre: 'Produit', valeur: (a) => a.produit.nom },
          { titre: 'Note', valeur: (a) => a.note,
            affiche: (a) => <span className="etoiles">{'★'.repeat(a.note)}{'☆'.repeat(5 - a.note)}</span> },
          { titre: 'Commentaire', valeur: (a) => a.commentaire },
        ]}
        actions={user.role === 'ARTISAN' ? null : (a) => (
          <>
            {a.client.id === clientId && <button onClick={() => edit(a)}>Modifier</button>}
            {(admin || a.client.id === clientId) && <button onClick={() => window.confirm('Supprimer cet avis ?') &&
              run(() => api(`/avis/${a.id}`, 'DELETE'))}>Supprimer</button>}
          </>
        )}
      />
    </>
  )
}
