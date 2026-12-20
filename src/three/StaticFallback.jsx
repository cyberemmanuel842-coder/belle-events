/** Static illustration shown when WebGL is unavailable. */
export default function StaticFallback({ note = 'Interactive 3D is unavailable on this device, so this is a static preview.' }) {
  const tables = []
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) tables.push([90 + c * 84 + (r % 2) * 20, 250 + r * 46])
  return (
    <div className="static-fallback">
      <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <radialGradient id="sfA" cx="30%" cy="20%" r="60%"><stop offset="0" stopColor="#ff1493" stopOpacity=".55" /><stop offset="1" stopColor="#ff1493" stopOpacity="0" /></radialGradient>
          <radialGradient id="sfB" cx="75%" cy="25%" r="55%"><stop offset="0" stopColor="#9fd8ff" stopOpacity=".5" /><stop offset="1" stopColor="#9fd8ff" stopOpacity="0" /></radialGradient>
          <linearGradient id="sfD" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f4b8cf" /><stop offset="1" stopColor="#c86d97" /></linearGradient>
        </defs>
        <rect width="640" height="400" fill="#0b0a0e" />
        <rect width="640" height="400" fill="url(#sfA)" />
        <rect width="640" height="400" fill="url(#sfB)" />
        <path d="M150 60 Q 175 170 200 60 Q 225 170 250 60 Q 275 170 300 60 Q 325 170 350 60 Q 375 170 400 60 Q 425 170 450 60 Q 475 170 490 60 L 490 190 L 150 190 Z" fill="url(#sfD)" opacity=".85" />
        <rect x="120" y="46" width="400" height="8" fill="#c9ccd3" />
        <rect x="120" y="46" width="8" height="160" fill="#c9ccd3" /><rect x="512" y="46" width="8" height="160" fill="#c9ccd3" />
        <rect x="140" y="186" width="360" height="22" rx="2" fill="#1a1420" />
        <circle cx="320" cy="140" r="44" fill="none" stroke="#d6b36a" strokeWidth="3" />
        {tables.map(([x, y], i) => (
          <g key={i}><ellipse cx={x} cy={y} rx="26" ry="9" fill="#fbf6ef" /><ellipse cx={x} cy={y - 16} rx="9" ry="7" fill="#f7c1d6" /></g>
        ))}
      </svg>
      <p>{note}</p>
    </div>
  )
}
