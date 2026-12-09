import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UploadCloud, FileText, X, Sparkles, ShieldCheck, ArrowRight } from 'lucide-react'
import api from '../api'

export default function NewAnalysis() {
  const [file, setFile] = useState(null)
  const [jobTitle, setJobTitle] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  const chooseFile = f => {
    setError('')
    if (!f) return
    if (!f.name.toLowerCase().endsWith('.pdf') || f.type !== 'application/pdf') {
      setError('Please choose a PDF file.')
      return
    }
    if (f.size > 5 * 1024 * 1024) {
      setError('The PDF must be 5 MB or smaller.')
      return
    }
    setFile(f)
  }

  const submit = async e => {
    e.preventDefault()
    setError('')
    if (!file) { setError('Please upload your resume PDF.'); return }
    if (description.trim().length < 30) { setError('Please enter a detailed job description (at least 30 characters).'); return }
    const body = new FormData()
    body.append('resume', file)
    body.append('job_title', jobTitle)
    body.append('job_description', description)
    setLoading(true)
    try {
      const response = await api.post('/analyses/', body, { headers: { 'Content-Type': 'multipart/form-data' } })
      navigate(`/analysis/${response.data.id}`)
    } catch (err) {
      const data = err.response?.data
      if (data && typeof data === 'object') setError(Object.entries(data).map(([k,v]) => `${k}: ${Array.isArray(v) ? v.join(' ') : v}`).join(' '))
      else setError('Analysis failed. Check that the backend is running and try again.')
    } finally { setLoading(false) }
  }

  return <div className="page-stack narrow-page">
    <div className="page-heading"><div><span className="eyebrow">NEW REPORT</span><h1>Analyze your resume</h1><p>Compare your resume with a specific job description.</p></div></div>
    <form className="panel analysis-form" onSubmit={submit}>
      <div className="form-section-title"><span className="step-number">01</span><div><h3>Upload your resume</h3><p>Choose a text-based PDF. Maximum file size: 5 MB.</p></div></div>
      <input ref={inputRef} type="file" accept=".pdf,application/pdf" hidden onChange={e => chooseFile(e.target.files?.[0])}/>
      {file ? <div className="selected-file"><div className="file-icon"><FileText size={22}/></div><div className="file-info"><strong>{file.name}</strong><span>{(file.size / 1024).toFixed(0)} KB · PDF document</span></div><button type="button" className="remove-file" onClick={() => {setFile(null); if(inputRef.current) inputRef.current.value=''}} aria-label="Remove file"><X size={18}/></button></div> :
      <button type="button" className="upload-zone" onClick={() => inputRef.current?.click()} onDragOver={e => e.preventDefault()} onDrop={e => {e.preventDefault();chooseFile(e.dataTransfer.files?.[0])}}><span className="upload-icon"><UploadCloud size={27}/></span><strong>Click to upload or drag and drop</strong><span>PDF files only · Up to 5 MB</span></button>}
      <div className="form-divider"/>
      <div className="form-section-title"><span className="step-number">02</span><div><h3>Job details</h3><p>Tell us which role you are targeting.</p></div></div>
      <label>Job title<input value={jobTitle} onChange={e => setJobTitle(e.target.value)} placeholder="e.g. Python Full-Stack Developer" maxLength={150} required/></label>
      <label>Job description<textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Paste the complete job description, including required skills, responsibilities and qualifications..." rows={9} required/></label>
      <div className="privacy-note"><ShieldCheck size={17}/><span>Your report is saved to your account. Upload only documents you have permission to process.</span></div>
      {error && <div className="error-box">{error}</div>}
      <button className="primary-btn full-btn analyze-btn" disabled={loading}>{loading ? <><span className="button-spinner"/> Analyzing resume...</> : <><Sparkles size={17}/> Analyze resume <ArrowRight size={17}/></>}</button>
    </form>
    <p className="disclaimer">This version analyzes selectable PDF text. Scanned PDFs and image-only resumes require OCR, which is not included.</p>
  </div>
}
