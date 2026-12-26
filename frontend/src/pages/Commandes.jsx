import { useState } from 'react'
import { api } from '../api'
import { useData } from '../useData'
import { useShop } from '../shop'
import { comparer, normaliser } from '../Tableau'
import { Champ, regles, useValidation } from '../validation'

const statuts = ['EN_ATTENTE', 'CONFIRMEE', 'EXPEDIEE', 'LIVREE', 'ANNULEE']
const titres = { ADMIN: 'Commandes', CLIENT: 'Mes commandes', ARTISAN: 'Mes ventes', LIVREUR: 'Livraisons' }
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
    <form onSubmit={envoyer} noValidate>
      {champ('transporteur', 'Transporteur')}
      {champ('numeroSuivi', 'Numéro de suivi')}
      {champ('adresse', 'Adresse (facultative)')}
      <button disabled={!controle.valide}>Créer la livraison</button>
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
      .map((c) => ({ ...c, lignes: c.lignes.filter((x) => x.produit.artisan.id === user.artisan.id) }))
      .filter((c) => c.lignes.length)
    : toutes

  const visibles = commandes
    .filter((c) => !statut || c.statut === statut)
    .filter((c) => normaliser(`${c.id} ${c.client.nom} ${c.lignes.map((x) => x.produit.nom).join(' ')}`)
      .includes(normaliser(recherche)))
    .sort(tris[tri][1])

  async function run(action) {
    try {
      await action()
      setError('')
    } catch (e) { setError(e.message) }
    reloadCommandes()
    reloadLivraisons()
  }

  function modifier(l) {
    const adresse = window.prompt('Nouvelle adresse de livraison', l.adresse || '')
    if (adresse === null) return
    const message = regles.requis(adresse) || regles.adresse(adresse)
    if (message) return setError(`Adresse : ${message}`)
    run(() => api(`/livraisons/${l.id}`, 'PUT',
      { adresse, transporteur: l.transporteur, numeroSuivi: l.numeroSuivi }))
  }

  return (
    <>
      <h1>{titres[role]}</h1>
      {error && <p className="error">{error}</p>}
      <div className="outils">
        <input type="search" placeholder="N°, client ou produit…" aria-label="Rechercher" value={recherche}
          onChange={(e) => setRecherche(e.target.value)} />
        <select aria-label="Statut" value={statut} onChange={(e) => setStatut(e.target.value)}>
          <option value="">Tous les statuts</option>
          {statuts.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Trier" value={tri} onChange={(e) => setTri(e.target.value)}>
          {Object.entries(tris).map(([k, [nom]]) => <option key={k} value={k}>{nom}</option>)}
        </select>
        <span>{visibles.length} résultat(s)</span>
      </div>
      {!visibles.length && <p>Aucune commande.</p>}
      {visibles.map((c) => {
        const l = livraisons.find((x) => x.commande.id === c.id)
        const terminee = c.statut === 'LIVREE' || c.statut === 'ANNULEE'
        return (
          <section key={c.id}>
            <h2>Commande n°{c.id} : {c.client.nom}</h2>
            <p>
              {new Date(c.dateCommande).toLocaleString('fr-FR')}
              {role !== 'ARTISAN' && ` | Total : ${c.total} DT`}
            </p>
            <ol className={c.statut === 'ANNULEE' ? 'suivi annule' : 'suivi'}>
              {['Reçue', 'Confirmée', 'Expédiée', 'Livrée'].map((e, i) => (
                <li key={e} className={i <= statuts.indexOf(c.statut) && c.statut !== 'ANNULEE' ? 'fait' : ''}>{e}</li>
              ))}
            </ol>
            {c.statut === 'ANNULEE' && <p><strong>Commande annulée</strong></p>}
            <ul>
              {c.lignes.map((x) => <li key={x.id}>{x.quantite} × {x.produit.nom} ({x.prixUnitaire} DT)</li>)}
            </ul>

            {/* le client peut annuler tant que rien n'est expédié */}
            {role === 'CLIENT' && c.statut === 'EN_ATTENTE' && (
              <button onClick={() => window.confirm('Annuler cette commande ?') &&
                run(() => api(`/commandes/${c.id}/statut?valeur=ANNULEE`, 'PUT'))}>Annuler ma commande</button>
            )}

            {l && (
              <p>
                <strong>Livraison :</strong> {l.statut} | {l.adresse} | {l.transporteur} | suivi {l.numeroSuivi}
                {l.dateExpedition && ` | expédiée le ${l.dateExpedition}`}
                {l.dateLivraison && ` | livrée le ${l.dateLivraison}`}
              </p>
            )}
            {!l && <p>Pas encore de livraison.</p>}

            {/* seul le livreur agit sur les livraisons */}
            {role === 'LIVREUR' && c.statut !== 'ANNULEE' && l && (
              <>
                {l.statut === 'PREPARATION' && (
                  <button onClick={() => run(() => api(`/livraisons/${l.id}/statut?valeur=EN_COURS`, 'PUT'))}>Expédier</button>
                )}
                {l.statut !== 'LIVREE' && (
                  <>
                    <button onClick={() => run(() => api(`/livraisons/${l.id}/statut?valeur=LIVREE`, 'PUT'))}>Marquer livrée</button>
                    <button onClick={() => modifier(l)}>Modifier l'adresse</button>
                  </>
                )}
              </>
            )}
            {role === 'LIVREUR' && !l && !terminee && (
              <FormLivraison onCreer={(body) => run(() => api(`/commandes/${c.id}/livraison`, 'POST', body))} />
            )}
          </section>
        )
      })}
    </>
  )
}
