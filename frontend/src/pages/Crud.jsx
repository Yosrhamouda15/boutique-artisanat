import { useEffect, useState } from 'react'
import { api } from '../api'
import { useData } from '../useData'
import Tableau from '../Tableau'
import { Champ, dejaPris, regles, useValidation } from '../validation'

// page CRUD commune aux produits, catégories, artisans et clients
export default function Crud({ title, url, fields, lecture = false, filtre, fixe = {} }) {
  const [error, setError] = useState('')
  const [items, reload] = useData(url, setError)
  const [form, setForm] = useState({})
  const [editId, setEditId] = useState(null)
  const [options, setOptions] = useState({})

  useEffect(() => {
    fields.filter((f) => f.ref).forEach((f) =>
      api(f.ref)
        .then((list) => setOptions((o) => ({ ...o, [f.name]: list })))
        .catch((e) => setError(e.message)))
  }, [fields])

  const erreurs = {}
  // champs du formulaire : certains ne concernent que certains rôles
  const saisis = fields.filter((f) => !(f.name in fixe) && (!f.si || f.si(form)))
  saisis.filter((f) => !f.deduit).forEach((f) => {
    const v = form[f.name]
    // en modification, un mot de passe vide conserve l'ancien
    let message = f.secret && editId && !v ? '' : regles[f.regle](v)
    if (!message && f.unique && dejaPris(items, f.name, v, editId)) message = 'Existe déjà'
    erreurs[f.name] = message
  })
  const controle = useValidation(erreurs)
  const saisir = (nom, valeur) => { setForm({ ...form, [nom]: valeur }); controle.toucher(nom) }
  const reset = () => { setForm({}); setEditId(null); controle.effacer() }

  async function save(e) {
    e.preventDefault()
    if (!controle.valide) return
    const body = {}
    fields.forEach((f) => {
      const v = f.deduit ? f.deduit(form) : fixe[f.name] ?? form[f.name]
      if (f.ref) body[f.name] = { id: Number(v) }
      else if (f.type === 'number') body[f.name] = Number(String(v).replace(',', '.'))
      else body[f.name] = v ?? ''
    })
    try {
      await api(editId ? `${url}/${editId}` : url, editId ? 'PUT' : 'POST', body)
      setError('')
      reset()
      reload()
    } catch (err) { setError(err.message) }
  }

  async function remove(id) {
    if (!window.confirm('Supprimer cet élément ?')) return
    try {
      await api(`${url}/${id}`, 'DELETE')
      setError('')
      reload()
    } catch (err) { setError(err.message) }
  }

  function edit(item) {
    const values = {}
    fields.forEach((f) => { values[f.name] = f.ref ? item[f.name]?.id : item[f.name] ?? '' })
    controle.effacer()
    setForm(values)
    setEditId(item.id)
  }

  return (
    <>
      <h1>{title}</h1>
      {error && <p className="error">{error}</p>}
      {!lecture && <form onSubmit={save} noValidate>
        {saisis.map((f) => f.deduit ? (
          <p key={f.name} className="ok">{f.label} : <b>{f.afficher(f.deduit(form)) || 'selon l’email'}</b></p>
        ) : (
          <Champ key={f.name} label={f.label} erreur={controle.erreur(f.name)}>
            {f.choices || f.ref ? (
              <select value={form[f.name] ?? ''} onBlur={() => controle.toucher(f.name)}
                onChange={(e) => saisir(f.name, e.target.value)}>
                <option value="">Choisir…</option>
                {f.choices
                  ? f.choices.map((c) => <option key={c}>{c}</option>)
                  : (options[f.name] || []).map((o) => <option key={o.id} value={o.id}>{o.nom}</option>)}
              </select>
            ) : (
              <input type={f.secret ? 'password' : 'text'} inputMode={f.type === 'number' ? 'decimal' : undefined}
                value={form[f.name] ?? ''} onBlur={() => controle.toucher(f.name)}
                onChange={(e) => saisir(f.name, e.target.value)} />
            )}
          </Champ>
        ))}
        <button disabled={!controle.valide}>{editId ? 'Modifier' : 'Ajouter'}</button>
        {editId && <button type="button" onClick={reset}>Annuler</button>}
      </form>}
      <Tableau
        lignes={filtre ? items.filter(filtre) : items}
        colonnes={fields.filter((f) => !f.secret && !f.absent).map((f) => ({
          titre: f.label,
          valeur: (x) => (f.ref ? x[f.name]?.nom : f.afficher ? f.afficher(x[f.name]) : x[f.name]),
        }))}
        actions={lecture ? null : (item) => (
          <>
            <button onClick={() => edit(item)}>Modifier</button>
            <button onClick={() => remove(item.id)}>Supprimer</button>
          </>
        )}
      />
    </>
  )
}
