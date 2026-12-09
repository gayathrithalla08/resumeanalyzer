import { useEffect, useState } from 'react'
import { Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom'
import { FileSearch, LayoutDashboard, PlusCircle, History, LogOut, UserRound, Menu, X } from 'lucide-react'
import api from './api'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import NewAnalysis from './pages/NewAnalysis'
import AnalysisDetail from './pages/AnalysisDetail'
import HistoryPage from './pages/HistoryPage'

function Protected({ children, user }) {
  return user ? children : <Navigate to="/login" replace />
}

function Shell({ user, onLogout, children }) {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/new-analysis', label: 'New Analysis', icon: PlusCircle },
    { to: '/history', label: 'Analysis History', icon: History },
  ]
  return <div className="app-shell">
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand"><span className="brand-icon"><FileSearch size={21}/></span><span>Resume<span className="accent">IQ</span></span></div>
      <div className="side-label">WORKSPACE</div>
      <nav>{navItems.map(item => {
        const Icon = item.icon
        return <Link key={item.to} onClick={() => setOpen(false)} className={`nav-link ${location.pathname === item.to ? 'active' : ''}`} to={item.to}><Icon size={18}/>{item.label}</Link>
      })}</nav>
      <div className="sidebar-bottom">
        <div className="profile-mini"><div className="avatar"><UserRound size={17}/></div><div className="profile-text"><strong>{user?.first_name || user?.username}</strong><span>{user?.email}</span></div></div>
        <button className="logout-btn" onClick={onLogout}><LogOut size={17}/> Sign out</button>
      </div>
    </aside>
    {open && <button className="mobile-overlay" onClick={() => setOpen(false)} aria-label="Close menu"/>}
    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X/> : <Menu/>}</button>
        <div className="breadcrumb">Workspace <span>/</span> <strong>{navItems.find(x => x.to === location.pathname)?.label || 'Analysis Report'}</strong></div>
        <div className="top-user"><div className="avatar small"><UserRound size={15}/></div><span>{user?.first_name || user?.username}</span></div>
      </header>
      <div className="page-content">{children}</div>
    </main>
  </div>
}

export default function App() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) { setChecking(false); return }
    api.get('/auth/me/').then(res => setUser(res.data)).catch(() => {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
    }).finally(() => setChecking(false))
  }, [])

  const logout = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    setUser(null)
    navigate('/login')
  }

  if (checking) return <div className="loading-screen"><div className="spinner"/><p>Loading ResumeIQ...</p></div>

  return <Routes>
    <Route path="/login" element={user ? <Navigate to="/" replace/> : <AuthPage mode="login" onAuth={setUser}/>}/>
    <Route path="/register" element={user ? <Navigate to="/" replace/> : <AuthPage mode="register" onAuth={setUser}/>}/>
    <Route path="/" element={<Protected user={user}><Shell user={user} onLogout={logout}><Dashboard/></Shell></Protected>}/>
    <Route path="/new-analysis" element={<Protected user={user}><Shell user={user} onLogout={logout}><NewAnalysis/></Shell></Protected>}/>
    <Route path="/history" element={<Protected user={user}><Shell user={user} onLogout={logout}><HistoryPage/></Shell></Protected>}/>
    <Route path="/analysis/:id" element={<Protected user={user}><Shell user={user} onLogout={logout}><AnalysisDetail/></Shell></Protected>}/>
    <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace/>}/>
  </Routes>
}
