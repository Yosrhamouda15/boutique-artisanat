import { useEffect, useState } from 'react'

const BLEU = '#0a66b7', BLEU_FONCE = '#084c8a', ROUGE = '#f04452', BLANC = '#ffffff', CLOU = '#10253f', PIERRE = '#eadfcb'

const points = (liste, r = 2.4) => liste.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={r} fill={CLOU} />)

// points répartis sur un arc de cercle
const arc = (cx, cy, r, de, a, n) =>
  Array.from({ length: n }, (_, i) => {
    const t = ((de + ((a - de) * i) / (n - 1)) * Math.PI) / 180
    return [cx + r * Math.cos(t), cy + r * Math.sin(t)]
  })

// un battant : bois peint, clous en motifs, heurtoir
function Battant({ cote }) {
  return (
    <span className={`battant ${cote}`}>
      <svg viewBox="0 0 110 380" preserveAspectRatio="none">
        <g transform={cote === 'droite' ? 'matrix(-1 0 0 1 110 0)' : undefined}>
          <path d="M0 380V110C0 49 49 0 110 0V380Z" fill={BLEU} />
          {[22, 44, 66, 88].map((x) => (
            <path key={x} d={`M${x} ${x < 44 ? 70 : x < 88 ? 30 : 8}V380`} stroke={BLEU_FONCE} strokeWidth="1.6" />
          ))}
          <path d="M6 374V112C6 55 52 8 105 6V374Z" fill="none" stroke={BLEU_FONCE} strokeWidth="3" />
          {points(arc(110, 112, 96, 182, 266, 15))}
          {points(Array.from({ length: 19 }, (_, i) => [14, 126 + i * 13]))}
          {/* croissant et fleur */}
          {points(arc(76, 92, 22, 70, 290, 13), 2)}
          {points([[84, 92], ...arc(84, 92, 8, 0, 300, 6)], 1.7)}
          {/* losange */}
          {points([[58, 150], [68, 163], [78, 176], [68, 189], [58, 202], [48, 189], [38, 176], [48, 163], [58, 176]])}
          {/* poisson */}
          {points([...arc(58, 318, 26, 225, 315, 6), ...arc(58, 282, 26, 45, 135, 6), [30, 290], [30, 310], [35, 300], [68, 297]], 2)}
          {points(Array.from({ length: 7 }, (_, i) => [26 + i * 12, 236]))}
          {points(Array.from({ length: 7 }, (_, i) => [26 + i * 12, 354]))}
          <rect x="0" y="244" width="110" height="7" fill={BLEU_FONCE} />
          <circle cx="92" cy="212" r="6" fill={CLOU} />
          <circle cx="92" cy="226" r="11" fill="none" stroke={CLOU} strokeWidth="4" />
        </g>
      </svg>
    </span>
  )
}

// l'atelier visible derrière la porte
function Atelier() {
  return (
    <svg className="atelier" viewBox="0 0 220 380" preserveAspectRatio="none">
      <path d="M0 380V110C0 49 49 0 110 0s110 49 110 110v270Z" fill="#fff6e8" />
      <path d="M110 0v52" stroke={CLOU} strokeWidth="2" />
      <g className="lanterne">
        <path d="M96 66l14-16 14 16-6 30h-16Z" fill="#ffd978" stroke={BLEU} strokeWidth="3" />
        <path d="M96 66h28M110 50v46" stroke={BLEU} strokeWidth="2" />
      </g>
      <text x="110" y="134" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="27" fill={BLEU}>Bienvenue</text>
      <text x="110" y="156" textAnchor="middle" fontSize="12" fill={CLOU}>chez nos artisans</text>
      {/* tapis suspendu */}
      <path d="M28 178h164" stroke="#8a5a2b" strokeWidth="5" />
      <rect x="62" y="180" width="96" height="82" fill={ROUGE} />
      <path d="M110 192l34 29-34 29-34-29Z" fill={BLANC} />
      <path d="M110 205l19 16-19 16-19-16Z" fill={BLEU} />
      <path d="M66 262v9M76 262v9M86 262v9M96 262v9M106 262v9M116 262v9M126 262v9M136 262v9M146 262v9M154 262v9" stroke={ROUGE} strokeWidth="2.5" />
      {/* étagère de poteries */}
      <rect x="0" y="334" width="220" height="8" fill="#8a5a2b" />
      <path d="M30 290h16v7c14 8 18 37 0 37H30c-18 0-14-29 0-37Z" fill={BLEU} />
      <path d="M20 316h36" stroke={BLANC} strokeWidth="4" />
      <path d="M84 308h52l-8 26H92Z" fill={BLANC} stroke={BLEU} strokeWidth="3" />
      <path d="M90 318l8 6 8-6 8 6 8-6 8 6" fill="none" stroke={ROUGE} strokeWidth="2.5" />
      <path d="M174 282h14v14c10 6 18 38-7 38s-17-32-7-38Z" fill={ROUGE} />
      <path d="M167 314h28" stroke={BLANC} strokeWidth="4" />
      <rect y="342" width="220" height="38" fill={PIERRE} />
    </svg>
  )
}

const carreau = (x, y) => (
  <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
    <rect width="30" height="30" fill={BLANC} stroke={BLEU} />
    <path d="M15 3l12 12-12 12L3 15Z" fill={BLEU} />
    <path d="M15 8l3 4 4 3-4 3-3 4-3-4-4-3 4-3Z" fill={BLANC} />
    <circle cx="15" cy="15" r="2.5" fill={ROUGE} />
  </g>
)

// encadrement : pierre taillée, zellige, marche et bougainvillier
function Cadre() {
  const fleurs = [[34, 70], [52, 52], [74, 42], [30, 98], [58, 76], [96, 32], [22, 126], [44, 112], [82, 60], [118, 28], [26, 156], [66, 32]]
  return (
    <svg className="cadre" viewBox="0 0 320 460">
      <path d="M22 440V170C22 94 84 32 160 32s138 62 138 138v270Z" fill={PIERRE} />
      {Array.from({ length: 13 }, (_, i) => {
        const [[x1, y1], [x2, y2]] = arc(160, 170, 124, 180 + i * 13.85, 193 + i * 13.85, 2)
        return <path key={i} d={`M${x1} ${y1}A124 124 0 0 1 ${x2} ${y2}`} fill="none" stroke={i % 2 ? BLEU : BLANC} strokeWidth="24" />
      })}
      {Array.from({ length: 9 }, (_, i) => [carreau(20, 170 + i * 30), carreau(270, 170 + i * 30)])}
      <rect x="10" y="440" width="300" height="16" rx="3" fill="#d8c8a8" />
      <g className="bougain">
        <path d="M24 190C18 100 70 40 150 26" fill="none" stroke="#3f7d4a" strokeWidth="3" />
        {fleurs.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${i * 37})`}>
            {[0, 120, 240].map((r) => <ellipse key={r} cy="-6" rx="6" ry="8" fill={i % 3 ? '#e0489b' : '#f26bb5'} transform={`rotate(${r})`} />)}
            <circle r="2" fill={BLANC} />
          </g>
        ))}
      </g>
    </svg>
  )
}

export default function Porte() {
  const [ouverte, setOuverte] = useState(false)

  // la porte s'ouvre toute seule après l'arrivée sur la page
  useEffect(() => {
    const t = setTimeout(() => setOuverte(true), 1600)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="scene">
      <button type="button" className={ouverte ? 'porte ouverte' : 'porte'} onClick={() => setOuverte(!ouverte)}
        aria-label={ouverte ? 'Fermer la porte' : 'Ouvrir la porte'}>
        <Cadre />
        <span className="baie">
          <Atelier />
          <Battant cote="gauche" />
          <Battant cote="droite" />
        </span>
      </button>
      <span className="etiquette e1">✦ Fait main</span>
      <span className="etiquette e2">Pièce unique</span>
      <span className="etiquette e3">Made in Tunisia</span>
    </div>
  )
}
