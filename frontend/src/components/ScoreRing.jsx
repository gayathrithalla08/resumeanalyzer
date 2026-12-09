export default function ScoreRing({ score = 0, size = 150 }) {
  const radius = 48
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference
  const color = score >= 75 ? '#34d399' : score >= 45 ? '#fbbf24' : '#fb7185'
  return <div className="score-ring-wrap" style={{ width: size, height: size }}>
    <svg width={size} height={size} viewBox="0 0 120 120" className="score-ring">
      <circle cx="60" cy="60" r={radius} fill="none" stroke="#263247" strokeWidth="9"/>
      <circle cx="60" cy="60" r={radius} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round"
        strokeDasharray={circumference} strokeDashoffset={offset} transform="rotate(-90 60 60)"/>
    </svg>
    <div className="score-center"><strong style={{ color }}>{Math.round(score)}%</strong><span>Match</span></div>
  </div>
}
