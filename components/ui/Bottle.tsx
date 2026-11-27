// Greyscale product-bottle placeholder (simple SVG), labelled "Prototype".
export default function Bottle({ className = '', id = 'bottle' }: { className?: string; id?: string }) {
  return (
    <figure className={className}>
      <svg viewBox="0 0 240 360" role="img" aria-labelledby={id + '-title'} className="w-full h-auto">
        <title id={id + '-title'}>QYOUR supplement bottle (prototype illustration)</title>
        <defs>
          <linearGradient id={id + '-body'} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#1A1A1A" />
            <stop offset="0.45" stopColor="#3A3A3A" />
            <stop offset="1" stopColor="#0D0D0D" />
          </linearGradient>
          <linearGradient id={id + '-cap'} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#D9D9D9" />
            <stop offset="0.5" stopColor="#F2F2F2" />
            <stop offset="1" stopColor="#BFBFBF" />
          </linearGradient>
        </defs>
        {/* shadow */}
        <ellipse cx="120" cy="338" rx="78" ry="9" fill="#E6E6E6" />
        {/* cap */}
        <rect x="78" y="22" width="84" height="46" rx="6" fill={`url(#${id}-cap)`} />
        <rect x="88" y="68" width="64" height="14" fill="#BFBFBF" />
        {/* body */}
        <path d="M70 82 h100 q22 0 22 24 v206 q0 22 -22 22 h-100 q-22 0 -22 -22 v-206 q0 -24 22 -24z" fill={`url(#${id}-body)`} />
        {/* label */}
        <rect x="62" y="150" width="116" height="130" fill="#FFFFFF" />
        <text x="120" y="200" textAnchor="middle" fontFamily="Georgia, serif" fontSize="24" letterSpacing="4" fill="#111111">QYOUR</text>
        <line x1="92" x2="148" y1="216" y2="216" stroke="#111111" strokeWidth="1" />
        <text x="120" y="244" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="10" letterSpacing="2.5" fill="#595959">PROTOTYPE</text>
      </svg>
      <figcaption className="mt-3 text-center eyebrow">Prototype</figcaption>
    </figure>
  )
}
