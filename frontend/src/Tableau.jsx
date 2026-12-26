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
    <section className="tableau-carte">
      <div className="outils tableau-outils">
        <label className="recherche-table">
          <span aria-hidden="true">⌕</span>
          <input type="search" placeholder="Rechercher…" aria-label="Rechercher" value={recherche}
            onChange={(e) => setRecherche(e.target.value)} />
        </label>
        <span className="compteur-resultats"><b>{visibles.length}</b> résultat(s)</span>
      </div>
      <div className="tableau-scroll">
        <table>
          <thead>
            <tr>
              {colonnes.map((c, i) => (
                <th key={c.titre} aria-sort={tri.i === i ? (tri.sens === 1 ? 'ascending' : 'descending') : 'none'}>
                  <button type="button" className="entete" onClick={() => setTri({ i, sens: tri.i === i ? -tri.sens : 1 })}>
                    <span>{c.titre}</span>
                    <span className="fleche-tri">{tri.i === i ? (tri.sens === 1 ? '▲' : '▼') : '↕'}</span>
                  </button>
                </th>
              ))}
              {actions && <th className="colonne-actions">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {visibles.map((l) => (
              <tr key={l.id}>
                {colonnes.map((c) => <td key={c.titre}>{c.affiche ? c.affiche(l) : c.valeur(l)}</td>)}
                {actions && <td className="actions-table">{actions(l)}</td>}
              </tr>
            ))}
            {visibles.length === 0 && (
              <tr>
                <td className="aucun-resultat" colSpan={colonnes.length + (actions ? 1 : 0)}>Aucun résultat trouvé</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
