import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useShop } from '../shop'
import { nomRole, roleDuMail } from '../roles'
import { Champ, regles, useValidation } from '../validation'

// page d'arrivée de chaque rôle
const accueil = { CLIENT: '/', ADMIN: '/commandes', ARTISAN: '/produits', LIVREUR: '/commandes' }
const vide = { nom: '', email: '', telephone: '', adresse: '', ville: '', code: '', motDePasse: '' }

export default function Connexion() {
  const { user, connecter, notify } = useShop()
  const [inscription, setInscription] = useState(false)
  const [voir, setVoir] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const [form, setForm] = useState(vide)
  const role = roleDuMail(form.email)
  // à la création, les champs demandés dépendent du rôle
  const creation = inscription ? role || 'CLIENT' : ''
  const avecTelephone = creation && creation !== 'ADMIN'
  const avecAdresse = creation === 'CLIENT'
  const avecVille = creation === 'LIVREUR' || creation === 'ARTISAN'
  const avecCode = creation && creation !== 'CLIENT'
  const controle = useValidation({
    nom: inscription ? regles.personne(form.nom) : '',
    email: inscription ? regles.compte(form.email) : regles.email(form.email),
    telephone: avecTelephone ? regles.mobile(form.telephone) : '',
    ville: avecVille ? regles.villeObligatoire(form.ville) : '',
    code: avecCode ? regles.requis(form.code) : '',
    motDePasse: inscription ? regles.motDePasse(form.motDePasse) : regles.requis(form.motDePasse),
    adresse: avecAdresse ? regles.requis(form.adresse) || regles.adresse(form.adresse) : '',
  })
  const saisir = (nom, valeur) => {
    setForm((f) => ({ ...f, [nom]: valeur }))
    controle.toucher(nom)
    setError('')
  }

  // à l'inscription, « sara » devient « sara@gmail.com »
  function quitter(nom) {
    controle.toucher(nom)
    if (inscription && nom === 'email' && form.email && !form.email.includes('@')) {
      saisir('email', form.email.trim() + '@gmail.com')
    }
  }

  const champ = (nom, label, type = 'text', auto = 'off') => (
    <Champ label={label} erreur={controle.erreur(nom)}>
      <input name={nom} type={type} autoComplete={auto} value={form[nom]} onBlur={() => quitter(nom)}
        onChange={(e) => saisir(nom, e.target.value)} />
    </Champ>
  )

  function reinitialiser() {
    setForm(vide)
    setError('')
    controle.effacer()
  }

  function choisirMode(creation) {
    setInscription(creation)
    reinitialiser()
  }

  async function envoyer(e) {
    e.preventDefault()
    if (!controle.valide) return
    try {
      const compte = await api(inscription ? '/auth/inscription' : '/auth/connexion', 'POST', form)
      connecter(compte)
      notify(`Bienvenue ${compte.nom} (${nomRole[compte.role]})`)
      navigate(accueil[compte.role])
    } catch (err) { setError(err.message) }
  }

  return (
    <div className="acces">
      <div className="acces-panneau">
        <p className="surtitre">✦ Maison de l’Artisan</p>
        {user ? (
          <>
            <h1>Vous êtes déjà connecté</h1>
            <p className="ok">{user.nom} — rôle : <b>{nomRole[user.role]}</b></p>
            <button type="button" onClick={() => navigate(accueil[user.role])}>Continuer</button>
            <button type="button" className="rouge" onClick={() => { connecter(null); reinitialiser() }}>
              Changer de compte
            </button>
          </>
        ) : (
          <>
            <h1>{inscription ? `Créer un compte ${nomRole[creation].toLowerCase()}` : 'Connexion'}</h1>
            <div className="onglets">
              {[[false, 'Se connecter'], [true, 'Créer un compte']].map(([creation, titre]) => (
                <button type="button" key={titre} aria-pressed={inscription === creation}
                  className={inscription === creation ? 'onglet actif' : 'onglet'} onClick={() => choisirMode(creation)}>
                  {titre}
                </button>
              ))}
            </div>
            {error && <p className="error">{error}</p>}
            <form onSubmit={envoyer} noValidate>
              {inscription && champ('nom', 'Nom', 'text', 'name')}
              {champ('email', 'Email', 'email')}
              {!inscription && role && <p className="ok">Espace {nomRole[role].toLowerCase()}</p>}
              {avecTelephone && champ('telephone', 'Téléphone', 'tel', 'tel')}
              {avecAdresse && champ('adresse', 'Adresse', 'text', 'street-address')}
              {avecVille && champ('ville', 'Ville / zone')}
              {avecCode && champ('code', 'Code d’équipe', 'password', 'new-password')}
              {champ('motDePasse', 'Mot de passe', voir ? 'text' : 'password', 'new-password')}
              <label className="voir">
                <input type="checkbox" checked={voir} onChange={() => setVoir(!voir)} /> Afficher le mot de passe
              </label>
              <button className="entrer" disabled={!controle.valide}>{inscription ? 'S’inscrire' : 'Se connecter'}</button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
