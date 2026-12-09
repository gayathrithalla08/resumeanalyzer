import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, FileText, Target, TrendingUp, Plus, Clock3, ChevronRight } from 'lucide-react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import api from '../api'
import ScoreRing from '../components/ScoreRing'

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { api.get('/dashboard/').then(r => setData(r.data)).catch(() => setError('Could not load dashboard. Please refresh.')) }, [])
  if (error) return <div className="error-box">{error}</div>
  if (!data) return <div className="loading-inline"><div className="spinner"/> Loading dashboard...</div>
  const recent = data.latest_analysis || []
  const chart = [...recent].reverse().map(x => ({ name: x.job_title.length > 13 ? x.job_title.slice(0, 13) + '…' : x.job_title, score: x.match_score }))
  return <div className="page-stack">
    <div className="page-heading"><div><span className="eyebrow">OVERVIEW</span><h1>Your dashboard</h1><p>Track your resume-to-role alignment at a glance.</p></div><Link className="primary-btn" to="/new-analysis"><Plus size={17}/> New analysis</Link></div>
    <div className="stat-grid">
      <div className="stat-card"><div className="stat-top"><span>Total analyses</span><span className="stat-icon blue"><FileText size={19}/></span></div><strong>{data.total_analyses}</strong><small>Reports created</small></div>
      <div className="stat-card"><div className="stat-top"><span>Average match</span><span className="stat-icon green"><Target size={19}/></span></div><strong>{Math.round(data.average_match_score)}%</strong><small>Across your analyses</small></div>
      <div className="stat-card"><div className="stat-top"><span>Latest reports</span><span className="stat-icon purple"><TrendingUp size={19}/></span></div><strong>{recent.length}</strong><small>Recent activity shown</small></div>
    </div>
    <div className="dashboard-grid">
      <section className="panel chart-panel"><div className="panel-heading"><div><h3>Recent match scores</h3><p>Latest five analyses</p></div><span className="muted-label">MATCH %</span></div>
        {chart.length ? <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={chart}><CartesianGrid strokeDasharray="3 3" stroke="#253247" vertical={false}/><XAxis dataKey="name" stroke="#8492a8" tick={{fontSize:11}}/><YAxis domain={[0,100]} stroke="#8492a8" tick={{fontSize:11}}/><Tooltip contentStyle={{background:'#111c2e',border:'1px solid #2a3950',borderRadius:10,color:'#e7edf7'}}/><Bar dataKey="score" name="Match score" fill="#38bdf8" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div> : <div className="empty-chart"><Target size={30}/><strong>No analysis data yet</strong><span>Create your first report to see match scores here.</span><Link to="/new-analysis">Start an analysis <ArrowUpRight size={14}/></Link></div>}
      </section>
      <section className="panel tip-panel"><div className="tip-icon"><TrendingUp size={20}/></div><span className="eyebrow">A BETTER APPLICATION</span><h3>Match the evidence, not just the keywords.</h3><p>Use your analysis to identify relevant experience. Only add skills you can honestly demonstrate through work, learning or projects.</p><Link to="/new-analysis" className="text-link">Analyze a job description <ChevronRight size={16}/></Link></section>
    </div>
    <section className="panel recent-panel"><div className="panel-heading"><div><h3>Recent analyses</h3><p>Your latest resume comparisons</p></div><Link to="/history" className="text-link">View history <ArrowUpRight size={15}/></Link></div>
      {recent.length ? <div className="table-wrap"><table><thead><tr><th>JOB ROLE</th><th>RESUME</th><th>MATCH</th><th>DATE</th><th></th></tr></thead><tbody>{recent.map(item => <tr key={item.id}><td><strong>{item.job_title}</strong></td><td>{item.original_filename}</td><td><span className={`score-label ${item.match_score >= 75 ? 'high' : item.match_score >= 45 ? 'mid' : 'low'}`}>{Math.round(item.match_score)}%</span></td><td><span className="date-cell"><Clock3 size={13}/>{formatDate(item.created_at)}</span></td><td><Link className="icon-link" to={`/analysis/${item.id}`}><ArrowUpRight size={17}/></Link></td></tr>)}</tbody></table></div> : <div className="empty-state"><FileText size={28}/><strong>Your analysis history is empty</strong><span>Upload a resume and compare it with a job description.</span><Link className="primary-btn" to="/new-analysis">Create first analysis</Link></div>}
    </section>
    <p className="disclaimer">ResumeIQ provides skill-based guidance only. A match score is not an ATS score, hiring prediction, or guarantee of interview selection.</p>
  </div>
}
