import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileSearch, ArrowUpRight, CalendarDays, Trash2 } from 'lucide-react'
import api from '../api'

export default function HistoryPage() {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(null)
  const load = () => api.get('/analyses/').then(r => setItems(r.data)).catch(() => setError('Could not load your analysis history.'))
  useEffect(() => { load() }, [])

  const remove = async id => {
    if (!window.confirm('Delete this analysis? This cannot be undone.')) return
    setDeleting(id)
    try { await api.delete(`/analyses/${id}/`); setItems(prev => prev.filter(x => x.id !== id)) }
    catch { setError('Could not delete this report.') }
    finally { setDeleting(null) }
  }

  if (!items) return <div className="loading-inline"><div className="spinner"/> Loading history...</div>
  return <div className="page-stack">
    <div className="page-heading"><div><span className="eyebrow">YOUR REPORTS</span><h1>Analysis history</h1><p>Revisit your previous resume comparisons.</p></div><Link to="/new-analysis" className="primary-btn">+ New analysis</Link></div>
    {error && <div className="error-box">{error}</div>}
    <section className="panel recent-panel">
      {items.length ? <div className="table-wrap"><table><thead><tr><th>JOB ROLE</th><th>RESUME FILE</th><th>MATCH SCORE</th><th>ANALYZED ON</th><th>ACTIONS</th></tr></thead><tbody>{items.map(item => <tr key={item.id}><td><strong>{item.job_title}</strong></td><td>{item.original_filename}</td><td><span className={`score-label ${item.match_score >= 75 ? 'high' : item.match_score >= 45 ? 'mid' : 'low'}`}>{Math.round(item.match_score)}%</span></td><td><span className="date-cell"><CalendarDays size={13}/>{new Date(item.created_at).toLocaleDateString()}</span></td><td><div className="row-actions"><Link className="icon-link" title="View report" to={`/analysis/${item.id}`}><ArrowUpRight size={17}/></Link><button className="icon-link delete-icon" title="Delete report" onClick={() => remove(item.id)} disabled={deleting === item.id}><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div> : <div className="empty-state"><FileSearch size={32}/><strong>No reports yet</strong><span>Your completed analyses will appear here.</span><Link className="primary-btn" to="/new-analysis">Create your first report</Link></div>}
    </section>
    <p className="disclaimer">Your reports are private to your account. Deleting a report also deletes its uploaded resume file from the application's managed storage through Django's model lifecycle only when storage cleanup is configured; for this local build, review stored media files when removing data permanently.</p>
  </div>
}
