import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, BriefcaseBusiness, CalendarDays, CheckCircle2, CircleAlert, Lightbulb, Trash2, FileText } from 'lucide-react'
import api from '../api'
import ScoreRing from '../components/ScoreRing'
import SkillPill from '../components/SkillPill'

export default function AnalysisDetail() {
  const { id } = useParams()
  const [item, setItem] = useState(null)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const navigate = useNavigate()
  useEffect(() => { api.get(`/analyses/${id}/`).then(r => setItem(r.data)).catch(() => setError('Analysis not found or you do not have permission to view it.')) }, [id])

  const remove = async () => {
    if (!window.confirm('Delete this analysis? This cannot be undone.')) return
    setDeleting(true)
    try { await api.delete(`/analyses/${id}/`); navigate('/history') }
    catch { setError('Could not delete this analysis.') }
    finally { setDeleting(false) }
  }

  if (error) return <div className="page-stack"><div className="error-box">{error}</div><Link to="/history" className="text-link"><ArrowLeft size={16}/> Back to history</Link></div>
  if (!item) return <div className="loading-inline"><div className="spinner"/> Loading report...</div>

  return <div className="page-stack">
    <div className="page-heading"><div><Link to="/history" className="back-link"><ArrowLeft size={15}/> All analyses</Link><span className="eyebrow">ANALYSIS REPORT</span><h1>{item.job_title}</h1><p>{item.original_filename} · {new Date(item.created_at).toLocaleString()}</p></div><button className="danger-outline" onClick={remove} disabled={deleting}><Trash2 size={16}/>{deleting ? 'Deleting...' : 'Delete report'}</button></div>
    <section className="panel result-hero">
      <div className="result-score"><ScoreRing score={item.match_score} size={170}/><div><span className="eyebrow">SKILL MATCH</span><h2>{item.match_score >= 75 ? 'Strong skill alignment' : item.match_score >= 45 ? 'Some skill alignment' : 'More skills to develop'}</h2><p>Based on recognized skills found in the resume and job description.</p></div></div>
      <div className="result-mini-stats"><div><strong>{item.matched_skills.length}</strong><span>Matched</span></div><div><strong>{item.missing_skills.length}</strong><span>Missing</span></div><div><strong>{item.required_skills.length}</strong><span>Recognized requirements</span></div></div>
    </section>
    <div className="results-grid">
      <section className="panel skills-panel"><div className="panel-heading"><div><h3><CheckCircle2 className="inline-icon success-text"/> Matched skills</h3><p>Recognized in both resume and job description</p></div></div><div className="skills-wrap">{item.matched_skills.length ? item.matched_skills.map(s => <SkillPill key={s} type="matched">{s}</SkillPill>) : <span className="muted-text">No matching skills detected.</span>}</div></section>
      <section className="panel skills-panel"><div className="panel-heading"><div><h3><CircleAlert className="inline-icon danger-text"/> Skills to review</h3><p>Present in the job description, not detected in resume</p></div></div><div className="skills-wrap">{item.missing_skills.length ? item.missing_skills.map(s => <SkillPill key={s} type="missing">{s}</SkillPill>) : <span className="muted-text">No missing recognized skills.</span>}</div></section>
    </div>
    <section className="panel skills-panel"><div className="panel-heading"><div><h3><FileText className="inline-icon"/> Skills detected in resume</h3><p>Skills found using the current keyword and alias dictionary</p></div></div><div className="skills-wrap">{item.resume_skills.length ? item.resume_skills.map(s => <SkillPill key={s}>{s}</SkillPill>) : <span className="muted-text">No known skills detected.</span>}</div></section>
    <section className="panel recommendation-panel"><div className="panel-heading"><div><h3><Lightbulb className="inline-icon yellow-text"/> Improvement suggestions</h3><p>Practical points to consider before applying</p></div></div><div className="recommendation-list">{item.recommendations.map((r,i) => <div className="recommendation-item" key={i}><span>{String(i+1).padStart(2,'0')}</span><p>{r}</p></div>)}</div></section>
    <section className="panel job-summary"><div><BriefcaseBusiness size={18}/><strong>Analyzed job</strong></div><p>{item.job_description}</p></section>
    <p className="disclaimer">This score measures overlap in the current skill dictionary only. It does not assess skill proficiency, years of experience, project quality, resume formatting, ATS compatibility, or likelihood of being hired.</p>
  </div>
}
