import { useState } from 'react'
import { api } from '../api'
import { useData } from '../useData'

const statuts = ['EN_ATTENTE', 'CONFIRMEE', 'EXPEDIEE', 'LIVREE', 'ANNULEE']

export default function Commandes() {
  const [error, setError] = useState('')
  const [commandes, reloadCommandes] = useData('/commandes', setError)
  const [livraisons, reloadLivraisons] = useData('/livraisons', setError)

  async function run(action) {
    try {
      await action()
      setError('')
    } catch (e) { setError(e.message) }
    reloadCommandes()
    reloadLivraisons()
  }

  function creer(e, commandeId) {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.target))
    if (!body.adresse) delete body.adresse
    run(() => api(`/commandes/${commandeId}/livraison`, 'POST', body))
  }

  function modifier(l) {
    const adresse = window.prompt('Nouvelle adresse de livraison', l.adresse || '')
    if (adresse === null) return
    run(() => api(`/livraisons/${l.id}`, 'PUT',
      { adresse, transporteur: l.transporteur, numeroSuivi: l.numeroSuivi }))
  }

  return (
    <>
      <h1>Commandes et livraisons</h1>
      {error && <p className="error">{error}</p>}
      {!commandes.length && <p>Aucune commande.</p>}
      {commandes.map((c) => {
        const l = livraisons.find((x) => x.commande.id === c.id)
        const terminee = c.statut === 'LIVREE' || c.statut === 'ANNULEE'
        return (
          <section key={c.id}>
            <h2>Commande n°{c.id} : {c.client.nom}</h2>
            <p>{new Date(c.dateCommande).toLocaleString('fr-FR')} | Total : {c.total} DT</p>
            <ol className={c.statut === 'ANNULEE' ? 'suivi annule' : 'suivi'}>
              {['Reçue', 'Confirmée', 'Expédiée', 'Livrée'].map((e, i) => (
                <li key={e} className={i <= statuts.indexOf(c.statut) && c.statut !== 'ANNULEE' ? 'fait' : ''}>{e}</li>
              ))}
            </ol>
            <ul>
              {c.lignes.map((x) => <li key={x.id}>{x.quantite} × {x.produit.nom} ({x.prixUnitaire} DT)</li>)}
            </ul>
            <label>
              Statut
              <select value={c.statut} disabled={terminee}
                onChange={(e) => run(() => api(`/commandes/${c.id}/statut?valeur=${e.target.value}`, 'PUT'))}>
                {statuts.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <button onClick={() => window.confirm('Supprimer la commande ?') &&
              run(() => api(`/commandes/${c.id}`, 'DELETE'))}>Supprimer la commande</button>
            <h3>Livraison</h3>
            {l ? (
              <>
                <p>
                  {l.statut} | {l.adresse} | {l.transporteur} | suivi {l.numeroSuivi}
                  {l.dateExpedition && ` | expédiée le ${l.dateExpedition}`}
                  {l.dateLivraison && ` | livrée le ${l.dateLivraison}`}
                </p>
                {l.statut === 'PREPARATION' && c.statut !== 'ANNULEE' && (
                  <button onClick={() => run(() => api(`/livraisons/${l.id}/statut?valeur=EN_COURS`, 'PUT'))}>Expédier</button>
                )}
                {l.statut !== 'LIVREE' && c.statut !== 'ANNULEE' && (
                  <button onClick={() => run(() => api(`/livraisons/${l.id}/statut?valeur=LIVREE`, 'PUT'))}>Marquer livrée</button>
                )}
                <button onClick={() => modifier(l)}>Modifier l'adresse</button>
                <button onClick={() => window.confirm('Supprimer la livraison ?') &&
                  run(() => api(`/livraisons/${l.id}`, 'DELETE'))}>Supprimer la livraison</button>
              </>
            ) : terminee ? <p>Pas de livraison.</p> : (
              <form onSubmit={(e) => creer(e, c.id)}>
                <label>Transporteur<input name="transporteur" required /></label>
                <label>Numéro de suivi<input name="numeroSuivi" required /></label>
                <label>Adresse (facultative)<input name="adresse" /></label>
                <button>Créer la livraison</button>
              </form>
            )}
          </section>
        )
      })}
    </>
  )
}
