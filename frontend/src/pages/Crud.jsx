import { useEffect, useState } from 'react'
import { api } from '../api'
import { useData } from '../useData'
import { useShop } from '../shop'
import Tableau from '../Tableau'
import { Champ, dejaPris, regles, useValidation } from '../validation'
import { domaines, roleDuMail } from '../roles'

// page CRUD commune aux produits, catégories, artisans et clients
export default function Crud({ title, url, fields, lecture = false, filtre, fixe = {} }) {
  const { user, connecter, notify } = useShop()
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
  if (url === '/utilisateurs' && form.role && roleDuMail(form.email) !== form.role) {
    erreurs.email = 'Le domaine de l’email ne correspond pas au rôle choisi'
  }
  const controle = useValidation(erreurs)
  const saisir = (nom, valeur) => {
    setForm((ancien) => {
      const suivant = { ...ancien, [nom]: valeur }
      if (url === '/utilisateurs' && nom === 'role' && ancien.email) {
        const local = String(ancien.email).split('@')[0]
        suivant.email = `${local}${domaines[valeur] || ''}`
      }
      return suivant
    })
    controle.toucher(nom)
  }
  const reset = () => { setError(''); setForm({}); setEditId(null); controle.effacer() }

  async function save(e) {
    e.preventDefault()
    const body = {}
    fields.forEach((f) => {
      const v = f.deduit ? f.deduit(form) : fixe[f.name] ?? form[f.name]
      if (f.ref) body[f.name] = { id: Number(v) }
      else if (f.type === 'number') body[f.name] = Number(String(v).replace(',', '.'))
      else body[f.name] = v ?? ''
    })
    try {
      const compte = await api(editId ? `${url}/${editId}` : url, editId ? 'PUT' : 'POST', body)
      setError('')
      if (editId && user && Number(editId) === Number(user.id)) connecter(compte)
      notify(editId ? `${title} modifié(e) avec succès` : `${title} ajouté(e) avec succès`)
      reset()
      reload()
    } catch (err) {
      setError(err.message)
      notify(err.message, true)
    }
  }

  async function remove(id, nom) {
    if (!window.confirm(`Supprimer « ${nom || 'cet élément'} » (n°${id}) ?`)) return
    try {
      await api(`${url}/${id}`, 'DELETE')
      setError('')
      reload()
    } catch (err) {
      setError(err.message)
      notify(err.message, true)
    }
  }

  function edit(item) {
    const values = {}
    fields.forEach((f) => {
      if (f.ref) values[f.name] = item[f.name]?.id ?? ''
      else if (f.name === 'adresse' && item.client) values[f.name] = item.client.adresse ?? ''
      else if (f.name === 'telephone' && item.client && item.telephone == null) values[f.name] = item.client.telephone ?? ''
      else if (f.name === 'imageUrl') values[f.name] = item.imageUrl ?? ''
      else values[f.name] = item[f.name] ?? ''
    })
    if (url === '/utilisateurs' && values.role && values.email) {
      values.email = `${String(values.email).split('@')[0]}${domaines[values.role] || ''}`
    }
    controle.effacer()
    setForm(values)
    setEditId(item.id)
    window.requestAnimationFrame(() => {
      const formulaire = document.getElementById(`formulaire-crud-${url.replace(/\W/g, '-')}`)
      formulaire?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      formulaire?.querySelector('input:not([type="password"]), select')?.focus({ preventScroll: true })
    })
  }

  return (
    <>
      <h1>{title}</h1>
      {error && <p className="error">{error}</p>}
      {!lecture && <form id={`formulaire-crud-${url.replace(/\W/g, '-')}`} className={editId ? 'crud-formulaire mode-edition' : 'crud-formulaire'} onSubmit={save} noValidate>
        {editId && <div className="bandeau-edition"><span>✎</span><div><strong>Modification en cours</strong><small>Modifiez les champs puis confirmez.</small></div></div>}
        {saisis.map((f) => f.deduit ? (
          <p key={f.name} className="ok">{f.label} : <b>{f.afficher(f.deduit(form)) || 'selon l’email'}</b></p>
        ) : (
          <Champ key={f.name} label={f.label} erreur={controle.erreur(f.name)}>
            {f.champFichier ? (
              <div className="champ-image-article">
                {form[f.name] && <img src={form[f.name]} alt="Aperçu de l’article" />}
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  if (!file.type.startsWith('image/')) {
                    setError('Veuillez sélectionner une image valide.')
                    return
                  }
                  if (file.size > 2 * 1024 * 1024) {
                    setError('La taille de l’image ne doit pas dépasser 2 Mo.')
                    return
                  }
                  setError('')
                  const reader = new FileReader()
                  reader.onload = () => { saisir(f.name, String(reader.result)); controle.toucher(f.name) }
                  reader.readAsDataURL(file)
                }} />
              </div>
            ) : f.choices || f.ref ? (
              <select value={form[f.name] ?? ''} onBlur={() => controle.toucher(f.name)}
                onChange={(e) => saisir(f.name, e.target.value)}>
                <option value="">Choisir…</option>
                {f.choices
                  ? f.choices.map((c) => <option key={c}>{c}</option>)
                  : (options[f.name] || []).map((o) => <option key={o.id} value={o.id}>{o.nom}</option>)}
              </select>
            ) : (
              <input type={f.secret ? 'password' : 'text'} inputMode={f.type === 'number' ? 'decimal' : undefined}
                placeholder={f.secret && editId ? 'Laisser vide pour conserver le mot de passe' : ''}
                value={form[f.name] ?? ''} onBlur={() => controle.toucher(f.name)}
                onChange={(e) => saisir(f.name, e.target.value)} />
            )}
          </Champ>
        ))}
        <button>{editId ? 'Modifier' : 'Ajouter'}</button>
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
            <button className="action-modifier" onClick={() => edit(item)}>Modifier</button>
            <button onClick={() => remove(item.id, item.nom)}>Supprimer</button>
          </>
        )}
      />
    </>
  )
}
