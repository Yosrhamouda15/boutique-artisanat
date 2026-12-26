import { useState } from 'react'
import { api } from '../api'
import { useData } from '../useData'
import { useShop } from '../shop'
import { comparer, normaliser } from '../Tableau'
import { Champ, regles, useValidation } from '../validation'

const statuts = ['EN_ATTENTE', 'CONFIRMEE', 'EXPEDIEE', 'LIVREE', 'ANNULEE']
const titres = { ADMIN: 'Commandes', CLIENT: 'Mes commandes', ARTISAN: 'Mes ventes', LIVREUR: 'Livraisons' }
const nomsStatut = {
  EN_ATTENTE: 'En attente', CONFIRMEE: 'Confirmée', EXPEDIEE: 'Expédiée', LIVREE: 'Livrée', ANNULEE: 'Annulée',
}
const livraisonTitres = { PREPARATION: 'Préparation', EN_COURS: 'En cours de livraison', LIVREE: 'Livrée' }
const tris = {
  recent: ['Plus récentes', (a, b) => comparer(b.dateCommande, a.dateCommande)],
  ancien: ['Plus anciennes', (a, b) => comparer(a.dateCommande, b.dateCommande)],
  total: ['Total décroissant', (a, b) => b.total - a.total],
  client: ['Client (A à Z)', (a, b) => comparer(a.client.nom, b.client.nom)],
}

function FormLivraison({ onCreer }) {
  const [form, setForm] = useState({ transporteur: '', numeroSuivi: '', adresse: '' })
  const controle = useValidation({
    transporteur: regles.titre(form.transporteur),
    numeroSuivi: regles.suivi(form.numeroSuivi),
    adresse: regles.adresse(form.adresse),
  })
  const champ = (nom, label) => (
    <Champ label={label} erreur={controle.erreur(nom)}>
      <input value={form[nom]} onBlur={() => controle.toucher(nom)}
        onChange={(e) => { setForm({ ...form, [nom]: e.target.value }); controle.toucher(nom) }} />
    </Champ>
  )
  function envoyer(e) {
    e.preventDefault()
    if (!controle.valide) return
    onCreer({ ...form, adresse: form.adresse || undefined })
  }
  return (
    <form className="livraison-form" onSubmit={(e) => { e.preventDefault(); if (controle.valide) onCreer({ ...form, adresse: form.adresse || undefined }) }} noValidate>
      <div className="livraison-form-titre"><span>＋</span><div><strong>Créer une livraison</strong><small>Ajoutez les informations de transport</small></div></div>
      {champ('transporteur', 'Transporteur')}
      {champ('numeroSuivi', 'Numéro de suivi')}
      {champ('adresse', 'Adresse (facultative)')}
      <button className="bouton-creation-livraison" disabled={!controle.valide}>Créer la livraison</button>
    </form>
  )
}

export default function Commandes() {
  const { user, clientId } = useShop()
  const role = user.role
  const [error, setError] = useState('')
  const [recherche, setRecherche] = useState('')
  const [statut, setStatut] = useState('')
  const [tri, setTri] = useState('recent')
  const [toutes, reloadCommandes] = useData(role === 'CLIENT' ? `/clients/${clientId}/commandes` : '/commandes', setError)
  const [livraisons, reloadLivraisons] = useData('/livraisons', setError)

  // un artisan ne voit que les lignes qui concernent ses produits
  const commandes = role === 'ARTISAN'
    ? toutes
      .map((c) => ({ ...c, lignes: c.lignes.filter((x) => x.produit.artisan?.id === user.artisan?.id) }))
      .filter((c) => c.lignes.length)
    : toutes

  const visibles = commandes
    .filter((c) => !statut || c.statut === statut)
    .filter((c) => normaliser(`${c.id} ${c.client.nom} ${c.lignes.map((x) => x.produit.nom).join(' ')}`)
      .includes(normaliser(recherche)))
    .sort(tris[tri][1])

  async function run(action) {
    try { await action(); setError('') } catch (e) { setError(e.message) }
    reloadCommandes()
    reloadLivraisons()
  }

  function modifier(l) {
    const adresse = window.prompt('Nouvelle adresse de livraison', l.adresse || '')
    if (adresse === null) return
    const message = regles.requis(adresse) || regles.adresse(adresse)
    if (message) return setError(`Adresse : ${message}`)
    run(() => api(`/livraisons/${l.id}`, 'PUT', { adresse, transporteur: l.transporteur, numeroSuivi: l.numeroSuivi }))
  }

  const etapesCommande = ['Reçue', 'Confirmée', 'Expédiée', 'Livrée']

  return (
    <div className="page-commandes">
      <header className="entete-page-commandes">
        <div><p className="surtitre">✦ Suivi & gestion</p><h1>{titres[role]}</h1></div>
        <span className="compteur-commandes"><b>{visibles.length}</b> commande(s)</span>
      </header>
      {error && <p className="error">{error}</p>}

      <div className="outils filtres-commandes">
        <label className="recherche-table recherche-commande">
          <span aria-hidden="true">⌕</span>
          <input type="search" placeholder="N°, client ou produit…" aria-label="Rechercher" value={recherche}
            onChange={(e) => setRecherche(e.target.value)} />
        </label>
        <select aria-label="Statut" value={statut} onChange={(e) => setStatut(e.target.value)}>
          <option value="">Tous les statuts</option>
          {statuts.map((s) => <option key={s} value={s}>{nomsStatut[s]}</option>)}
        </select>
        <select aria-label="Trier" value={tri} onChange={(e) => setTri(e.target.value)}>
          {Object.entries(tris).map(([k, [nom]]) => <option key={k} value={k}>{nom}</option>)}
        </select>
      </div>

      {!visibles.length && (
        <div className="etat-vide-commandes"><span>◇</span><h2>Aucune commande trouvée</h2><p>Modifiez vos filtres ou attendez une nouvelle commande.</p></div>
      )}

      <div className="liste-commandes">
        {visibles.map((c) => {
          const l = livraisons.find((x) => x.commande.id === c.id)
          const terminee = c.statut === 'LIVREE' || c.statut === 'ANNULEE'
          const indexStatut = statuts.indexOf(c.statut)
          const progressionLivraison = !l ? 0 : l.statut === 'PREPARATION' ? 1 : l.statut === 'EN_COURS' ? 2 : 3

          return (
            <article key={c.id} className={`commande-carte ${c.statut === 'ANNULEE' ? 'commande-annulee' : ''}`}>
              <header className="commande-entete">
                <div className="commande-identite">
                  <span className="commande-numero">#{String(c.id).padStart(3, '0')}</span>
                  <div><p>Commande</p><h2>{c.client.nom}</h2></div>
                </div>
                <div className="commande-meta">
                  <span className={`badge-statut statut-${c.statut.toLowerCase()}`}><i />{nomsStatut[c.statut]}</span>
                  {role !== 'ARTISAN' && <strong className="commande-total">{c.total} <small>DT</small></strong>}
                </div>
              </header>

              <div className="commande-contenu">
                <div className="commande-principale">
                  <div className="commande-date"><span>⌁</span>{new Date(c.dateCommande).toLocaleString('fr-FR')}</div>

                  <ol className={c.statut === 'ANNULEE' ? 'suivi suivi-annule' : 'suivi'}>
                    {etapesCommande.map((e, i) => (
                      <li key={e} className={i <= indexStatut && c.statut !== 'ANNULEE' ? 'fait' : ''}>
                        <span className="suivi-point">{i <= indexStatut && c.statut !== 'ANNULEE' ? '✓' : i + 1}</span>
                        <span>{e}</span>
                      </li>
                    ))}
                  </ol>

                  {c.statut === 'ANNULEE' && <div className="commande-annulation"><span>×</span><strong>Commande annulée</strong></div>}

                  <div className="produits-commande">
                    {c.lignes.map((x) => (
                      <div className="ligne-produit" key={x.id}>
                        <span className="produit-quantite">{x.quantite}</span>
                        <div><strong>{x.produit.nom}</strong><small>Article × {x.quantite}</small></div>
                        <b>{x.prixUnitaire * x.quantite} DT</b>
                      </div>
                    ))}
                  </div>

                  {role === 'CLIENT' && c.statut === 'EN_ATTENTE' && (
                    <button className="bouton-annuler" onClick={() => window.confirm('Annuler cette commande ?') && run(() => api(`/commandes/${c.id}/statut?valeur=ANNULEE`, 'PUT'))}>Annuler ma commande</button>
                  )}
                </div>

                <aside className="panneau-livraison">
                  <div className="livraison-entete">
                    <div><span className="livraison-icone">{l?.statut === 'LIVREE' ? '✓' : '▰'}</span><div><p>Livraison</p><strong>{l ? livraisonTitres[l.statut] : 'À organiser'}</strong></div></div>
                    {l && <span className={`livraison-badge statut-livraison-${l.statut.toLowerCase()}`}>{l.statut.replace('_', ' ')}</span>}
                  </div>

                  {l ? (
                    <>
                      <ol className="suivi-livraison">
                        {['Préparation', 'En transit', 'Livrée'].map((e, i) => (
                          <li key={e} className={i + 1 <= progressionLivraison ? 'fait' : ''}><span>{i + 1 <= progressionLivraison ? '✓' : i + 1}</span><small>{e}</small></li>
                        ))}
                      </ol>
                      <dl className="details-livraison">
                        <div><dt>Adresse</dt><dd>{l.adresse || '—'}</dd></div>
                        <div><dt>Transporteur</dt><dd>{l.transporteur}</dd></div>
                        <div><dt>Suivi</dt><dd className="numero-suivi">{l.numeroSuivi}</dd></div>
                        {l.dateExpedition && <div><dt>Expédition</dt><dd>{l.dateExpedition}</dd></div>}
                        {l.dateLivraison && <div><dt>Livraison</dt><dd>{l.dateLivraison}</dd></div>}
                      </dl>

                      {role === 'LIVREUR' && c.statut !== 'ANNULEE' && (
                        <div className="actions-livraison">
                          {l.statut === 'PREPARATION' && <button onClick={() => run(() => api(`/livraisons/${l.id}/statut?valeur=EN_COURS`, 'PUT'))}>Expédier la commande</button>}
                          {l.statut !== 'LIVREE' && <><button onClick={() => run(() => api(`/livraisons/${l.id}/statut?valeur=LIVREE`, 'PUT'))}>Marquer livrée</button><button className="bouton-secondaire" onClick={() => modifier(l)}>Modifier l'adresse</button></>}
                        </div>
                      )}
                    </>
                  ) : (
                    role === 'LIVREUR' && !terminee
                      ? <FormLivraison onCreer={(body) => run(() => api(`/commandes/${c.id}/livraison`, 'POST', body))} />
                      : <div className="livraison-attente"><span>↗</span><p>La livraison n’a pas encore été créée.</p></div>
                  )}
                </aside>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
