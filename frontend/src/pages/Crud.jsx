import { useEffect, useState } from 'react'
import { api } from '../api'
import { useData } from '../useData'

// page CRUD commune aux produits, catégories, artisans et clients
export default function Crud({ title, url, fields }) {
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

  const reset = () => { setForm({}); setEditId(null) }

  async function save(e) {
    e.preventDefault()
    const body = {}
    fields.forEach((f) => {
      const v = form[f.name]
      if (f.ref) body[f.name] = { id: Number(v) }
      else if (f.type === 'number') body[f.name] = Number(v)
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
    setForm(values)
    setEditId(item.id)
  }

  return (
    <>
      <h1>{title}</h1>
      {error && <p className="error">{error}</p>}
      <form onSubmit={save}>
        {fields.map((f) => (
          <label key={f.name}>
            {f.label}
            {f.ref ? (
              <select required value={form[f.name] ?? ''}
                onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}>
                <option value="">Choisir…</option>
                {(options[f.name] || []).map((o) => <option key={o.id} value={o.id}>{o.nom}</option>)}
              </select>
            ) : (
              <input type={f.type || 'text'} required={f.required} value={form[f.name] ?? ''}
                min={f.type === 'number' ? 0 : undefined} step={f.name === 'prix' ? '0.01' : undefined}
                onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
            )}
          </label>
        ))}
        <button>{editId ? 'Modifier' : 'Ajouter'}</button>
        {editId && <button type="button" onClick={reset}>Annuler</button>}
      </form>
      <table>
        <thead>
          <tr>{fields.map((f) => <th key={f.name}>{f.label}</th>)}<th>Actions</th></tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              {fields.map((f) => <td key={f.name}>{f.ref ? item[f.name]?.nom : item[f.name]}</td>)}
              <td>
                <button onClick={() => edit(item)}>Modifier</button>
                <button onClick={() => remove(item.id)}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
