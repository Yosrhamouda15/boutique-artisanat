import { useState } from 'react'

// ignore les majuscules et les accents
export const normaliser = (v) => String(v ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export const comparer = (a, b) =>
  typeof a === 'number' && typeof b === 'number' ? a - b : String(a ?? '').localeCompare(String(b ?? ''), 'fr', { numeric: true })

// tableau avec recherche instantanée et tri par clic sur les colonnes
export default function Tableau({ colonnes, lignes, actions }) {
  const [recherche, setRecherche] = useState('')
  const [tri, setTri] = useState({ i: 0, sens: 1 })

  const visibles = lignes
    .filter((l) => colonnes.some((c) => normaliser(c.valeur(l)).includes(normaliser(recherche))))
    .sort((a, b) => tri.sens * comparer(colonnes[tri.i].valeur(a), colonnes[tri.i].valeur(b)))

  return (
    <>
      <div className="outils">
        <input type="search" placeholder="Rechercher…" aria-label="Rechercher" value={recherche}
          onChange={(e) => setRecherche(e.target.value)} />
        <span>{visibles.length} résultat(s)</span>
      </div>
      <table>
        <thead>
          <tr>
            {colonnes.map((c, i) => (
              <th key={c.titre} aria-sort={tri.i === i ? (tri.sens === 1 ? 'ascending' : 'descending') : 'none'}>
                <button type="button" className="entete" onClick={() => setTri({ i, sens: tri.i === i ? -tri.sens : 1 })}>
                  {c.titre} {tri.i === i ? (tri.sens === 1 ? '▲' : '▼') : '↕'}
                </button>
              </th>
            ))}
            {actions && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {visibles.map((l) => (
            <tr key={l.id}>
              {colonnes.map((c) => <td key={c.titre}>{c.affiche ? c.affiche(l) : c.valeur(l)}</td>)}
              {actions && <td>{actions(l)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
