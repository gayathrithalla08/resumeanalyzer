export default function SkillPill({ children, type = 'neutral' }) {
  return <span className={`skill-pill ${type}`}>{children}</span>
}
