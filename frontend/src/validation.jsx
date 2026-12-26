import { useState } from 'react'
import { roleDuMail } from './roles'
import { normaliser } from './Tableau'

const texte = (v) => String(v ?? '').trim()

// chaque règle renvoie un message d'erreur, ou '' si la valeur est correcte
export const regles = {
  requis: (v) => (texte(v) ? '' : 'Champ obligatoire'),
  personne: (v) => regles.requis(v) ||
    (/^[\p{L}][\p{L} '’-]{1,49}$/u.test(texte(v)) ? '' : '2 à 50 caractères, lettres uniquement'),
  titre: (v) => regles.requis(v) || (texte(v).length >= 2 && texte(v).length <= 60 ? '' : 'Entre 2 et 60 caractères'),
  email: (v) => regles.requis(v) ||
    (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(texte(v)) ? '' : 'Format attendu : nom@domaine.tn'),
  compte: (v) => regles.email(v) ||
    (roleDuMail(v) ? '' : 'Terminez par @gmail.com, @admin.com, @boutique.tn ou @artisan.tn'),
  mobile: (v) => regles.requis(v) || regles.telephone(v),
  telephone: (v) => (!texte(v) || /^\d{8}$/.test(texte(v)) ? '' : '8 chiffres exactement'),
  ville: (v) => (!texte(v) || /^[\p{L} '’-]{2,50}$/u.test(texte(v)) ? '' : 'Lettres uniquement'),
  villeObligatoire: (v) => regles.requis(v) || regles.ville(v),
  court: (v) => (texte(v).length <= 255 ? '' : '255 caractères maximum'),
  prix: (v) => regles.requis(v) ||
    (/^\d+([.,]\d{1,2})?$/.test(texte(v)) && Number(texte(v).replace(',', '.')) > 0
      ? '' : 'Nombre supérieur à 0, 2 décimales maximum'),
  stock: (v) => regles.requis(v) || (/^\d+$/.test(texte(v)) ? '' : 'Nombre entier, 0 ou plus'),
  motDePasse: (v) => regles.requis(v) ||
    (/^(?=.*[A-Za-z])(?=.*\d).{6,}$/.test(v) ? '' : '6 caractères minimum, avec une lettre et un chiffre'),
  suivi: (v) => regles.requis(v) ||
    (/^[A-Za-z0-9-]{3,20}$/.test(texte(v)) ? '' : '3 à 20 lettres, chiffres ou tirets'),
  adresse: (v) => (!texte(v) || (texte(v).length >= 3 && texte(v).length <= 255) ? '' : 'Entre 3 et 255 caractères'),
}

// vrai si la valeur existe déjà dans une autre ligne
export const dejaPris = (liste, champ, v, idActuel) =>
  liste.some((x) => x.id !== idActuel && normaliser(x[champ]) === normaliser(texte(v)))

// les erreurs sont recalculées à chaque frappe ; on les montre dès que le champ a été touché
export function useValidation(erreurs) {
  const [touches, setTouches] = useState({})
  return {
    valide: Object.values(erreurs).every((e) => !e),
    toucher: (nom) => setTouches((t) => ({ ...t, [nom]: true })),
    toucherTous: () => setTouches(Object.fromEntries(Object.keys(erreurs).map((nom) => [nom, true]))),
    effacer: () => setTouches({}),
    erreur: (nom) => (touches[nom] ? erreurs[nom] || '' : null),
  }
}

// champ avec son message : rouge si incorrect, bleu si correct
export function Champ({ label, erreur, children }) {
  const etat = erreur === null ? '' : erreur ? 'faux' : 'juste'
  return (
    <label className={`champ ${etat}`}>
      {label}
      {children}
      <span className="message" aria-live="polite">{erreur === null ? '' : erreur || '✓'}</span>
    </label>
  )
}
