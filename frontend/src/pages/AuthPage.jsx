import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FileSearch, ArrowRight, Eye, EyeOff, Sparkles, ShieldCheck, Target } from 'lucide-react'
import api from '../api'

export default function AuthPage({ mode, onAuth }) {
  const isRegister = mode === 'register'
  const [form, setForm] = useState({ first_name: '', last_name: '', username: '', email: '', password: '', password_confirm: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const update = e => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (isRegister) {
        await api.post('/auth/register/', form)
      }
      const login = await api.post('/auth/token/', { username: form.username, password: form.password })
      localStorage.setItem('accessToken', login.data.access)
      localStorage.setItem('refreshToken', login.data.refresh)
      const me = await api.get('/auth/me/')
      onAuth(me.data)
      navigate('/')
    } catch (err) {
      const data = err.response?.data
      if (data && typeof data === 'object') {
        const messages = Object.entries(data).map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(' ') : value}`).join(' ')
        setError(messages || 'Unable to continue. Please check your details.')
      } else setError('Unable to connect. Make sure the Django backend is running.')
    } finally { setLoading(false) }
  }

  return <div className="auth-layout">
    <section className="auth-showcase">
      <div className="brand auth-brand"><span className="brand-icon"><FileSearch size={21}/></span><span>Resume<span className="accent">IQ</span></span></div>
      <div className="showcase-copy">
        <span className="eyebrow"><Sparkles size={14}/> SMARTER CAREER PREPARATION</span>
        <h1>Make your resume<br/><span>work harder.</span></h1>
        <p>Understand how your skills align with a job description. Find gaps, get practical suggestions, and prepare with clarity.</p>
        <div className="showcase-points"><div><Target size={18}/><span>Skill-by-skill comparison</span></div><div><ShieldCheck size={18}/><span>Your own private analysis history</span></div></div>
      </div>
      <div className="showcase-foot">A practical resume analysis workspace</div>
    </section>
    <section className="auth-form-side">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-heading"><span className="eyebrow">WELCOME {isRegister ? 'ABOARD' : 'BACK'}</span><h2>{isRegister ? 'Create your account' : 'Sign in to ResumeIQ'}</h2><p>{isRegister ? 'Set up your workspace in a few steps.' : 'Continue improving your job applications.'}</p></div>
        {isRegister && <div className="form-row"><label>First name<input name="first_name" value={form.first_name} onChange={update} placeholder="First name" required/></label><label>Last name<input name="last_name" value={form.last_name} onChange={update} placeholder="Last name"/></label></div>}
        <label>Username<input name="username" value={form.username} onChange={update} placeholder="Enter username" autoComplete="username" required/></label>
        {isRegister && <label>Email address<input type="email" name="email" value={form.email} onChange={update} placeholder="you@example.com" required/></label>}
        <label>Password<div className="password-wrap"><input type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={update} placeholder="Enter password" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={8}/><button type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
        {isRegister && <label>Confirm password<input type="password" name="password_confirm" value={form.password_confirm} onChange={update} placeholder="Confirm password" required minLength={8}/></label>}
        {error && <div className="error-box">{error}</div>}
        <button className="primary-btn full-btn" disabled={loading}>{loading ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'} <ArrowRight size={17}/></button>
        <p className="auth-switch">{isRegister ? 'Already have an account?' : "Don't have an account?"} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create account'}</Link></p>
      </form>
    </section>
  </div>
}
