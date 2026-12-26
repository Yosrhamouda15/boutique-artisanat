const BLEU = '#0a66b7', CIEL = '#4a9fe0', CREME = '#ffffff', ROUGE = '#f04452', NOIR = '#0d2238'

export function Jasmin() {
  return (
    <div className="jasmins" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <svg key={i} viewBox="-12 -12 24 24" style={{
          left: `${(i * 61) % 100}%`, width: 12 + (i % 4) * 4,
          animationDelay: `${-i * 1.7}s`, animationDuration: `${11 + (i % 5) * 2}s`,
        }}>
          {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cy="-6" rx="3.6" ry="6" fill="#fff" stroke="#c9d9ea" strokeWidth=".6" transform={`rotate(${r})`} />)}
          <circle r="2.4" fill={ROUGE} />
        </svg>
      ))}
    </div>
  )
}

const Jarre = () => (
  <>
    <path d="M78 40h44v14c0 6 26 24 26 58 0 30-20 52-48 52s-48-22-48-52c0-34 26-52 26-58Z" fill={CREME} />
    <path d="M57 92q43 16 86 0M53 122q47 18 94 0" fill="none" stroke={BLEU} strokeWidth="7" />
    <path d="M62 107l10-8 10 12 10-10 10 12 10-12 10 10 10-8" fill="none" stroke={ROUGE} strokeWidth="4" />
    <path d="M78 54c-24 0-32 20-22 34M122 54c24 0 32 20 22 34" fill="none" stroke={CREME} strokeWidth="8" />
  </>
)

const Margoum = () => (
  <>
    <rect x="45" y="36" width="110" height="128" fill={ROUGE} />
    <rect x="53" y="44" width="94" height="112" fill="none" stroke={CREME} strokeWidth="3" strokeDasharray="7 4" />
    {[72, 100, 128].map((y) => (
      <g key={y}>
        <path d={`M100 ${y - 14}L128 ${y}L100 ${y + 14}L72 ${y}Z`} fill={NOIR} />
        <path d={`M100 ${y - 7}L114 ${y}L100 ${y + 7}L86 ${y}Z`} fill={ROUGE} />
      </g>
    ))}
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${49 + i * 9.3} 36v-10M${49 + i * 9.3} 164v10`} stroke={CREME} strokeWidth="2.5" />)}
  </>
)

const Couffin = () => (
  <>
    <path d="M68 82c0-50 64-50 64 0" fill="none" stroke="#0d2238" strokeWidth="7" />
    <path d="M42 80h116l-18 82H60Z" fill="#ffffff" />
    <path d="M46 98h108M51 120h98M56 142h88M70 82l6 78M100 82v80M130 82l-6 78" stroke="#0a66b7" strokeWidth="3" />
    <circle cx="100" cy="120" r="14" fill={ROUGE} />
  </>
)

const Khomsa = () => (
  <>
    <path d="M70 100V62c0-12 16-12 16 0v24V44c0-13 28-13 28 0v42V62c0-12 16-12 16 0v38c14-22 34-16 22 2l-14 30c-7 19-22 32-38 32s-31-13-38-32l-14-30c-12-18 8-24 22-2Z" fill={CREME} stroke={BLEU} strokeWidth="4" />
    <path d="M76 126q24-24 48 0q-24 24-48 0Z" fill={BLEU} />
    <circle cx="100" cy="126" r="8" fill={CREME} />
    <circle cx="100" cy="126" r="4" fill={NOIR} />
  </>
)

const Poisson = () => (
  <>
    <path d="M38 100q48-58 100 0q-52 58-100 0Z" fill={CREME} />
    <path d="M136 100l34-30v60Z" fill={ROUGE} />
    <circle cx="66" cy="92" r="6" fill={NOIR} />
    <path d="M86 76q16 24 0 48M104 78q14 22 0 44" fill="none" stroke={BLEU} strokeWidth="5" />
  </>
)

// illustration choisie d'après le nom du produit ou de sa catégorie
export function Objet({ produit }) {
  if (produit.imageUrl) {
    return <img key={`${produit.id}-${produit.imageUrl?.length}`} className="objet objet-photo" src={produit.imageUrl} alt={produit.nom} />
  }
  const texte = `${produit.categorie.nom} ${produit.nom}`.toLowerCase()
  const [Dessin, fond] =
    /tapis|margoum|tiss|kilim/.test(texte) ? [Margoum, BLEU]
    : /panier|couffin|alfa|vann/.test(texte) ? [Couffin, CIEL]
    : /bijou|khomsa|argent|collier|bague/.test(texte) ? [Khomsa, ROUGE]
    : /poterie|c[ée]ram|vase|jarre|argile/.test(texte) ? [Jarre, BLEU]
    : [Poisson, CIEL]
  return (
    <svg className="objet" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <rect x="-200" y="-50" width="600" height="300" fill={fond} />
      <g className="halo" fill="none" stroke="#ffffff33" strokeWidth="2">
        {[0, 30, 60].map((r) => <rect key={r} x="25" y="25" width="150" height="150" transform={`rotate(${r} 100 100)`} />)}
      </g>
      <g className="piece"><Dessin /></g>
    </svg>
  )
}
