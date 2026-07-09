// Path: src/components/user/Login.tsx
// ============================================================

import { useState, useCallback } from "react"
import { useNavigate } from "react-router-dom"

const generateCaptcha = () => {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

interface CompanyInfo {
  cin: string
  name: string
}

const Login = () => {
  const navigate = useNavigate()

  // ── Login form state ─────────────────────────────────────
  const [userid, setUserid] = useState('')
  const [password, setPassword] = useState('')
  const [captchaText, setCaptchaText] = useState(() => generateCaptcha())
  const [captchaInput, setCaptchaInput] = useState('')
  const [captchaVerified, setCaptchaVerified] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // ── Company popup state ───────────────────────────────────
  const [showPopup, setShowPopup] = useState(false)
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>({ cin: '', name: '' })
  const [companies, setCompanies] = useState<{ id: number; name: string }[]>([])
  const [selectedCompany, setSelectedCompany] = useState('')

  // ── CAPTCHA ───────────────────────────────────────────────
  const refreshCaptcha = useCallback(() => {
    setCaptchaText(generateCaptcha())
    setCaptchaInput('')
    setCaptchaVerified(false)
    setError('')
  }, [])

  const handleVerify = useCallback(() => {
    if (!captchaInput.trim()) { setError('Please enter CAPTCHA.'); return }
    if (captchaInput.trim() === captchaText) {
      setCaptchaVerified(true)
      setError('')
    } else {
      setError('CAPTCHA does not match. Try again.')
      refreshCaptcha()
    }
  }, [captchaInput, captchaText, refreshCaptcha])

  // ── Login → show popup ────────────────────────────────────
  const handleLogin = useCallback(async () => {
    setError('')
    if (!captchaVerified) { setError('Please verify CAPTCHA before logging in.'); return }
    if (!userid.trim() || !password.trim()) { setError('Please enter User ID and Password.'); return }

    setLoading(true)
    try {
      const res = await fetch('/users/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userid: userid.trim(), password: password.trim() }),
      })
      const data = await res.json()

      if (res.ok && data.message === 'Login successful') {
        // Save to localStorage
        localStorage.setItem('userid', data.userid)
        localStorage.setItem('cin', data.cin)

        // Fetch companies list for dropdown
        const compRes = await fetch(`/users/companies/${data.cin}/`)
        const compData = await compRes.json()

        setCompanyInfo({ cin: data.cin, name: data.userid })
        setCompanies(Array.isArray(compData) ? compData : [])
        setShowPopup(true)
      } else {
        setError(data.error || 'Invalid User ID or Password.')
        refreshCaptcha()
      }
    } catch {
      setError('Network error. Please check if backend is running.')
    } finally {
      setLoading(false)
    }
  }, [captchaVerified, userid, password, refreshCaptcha])

  // ── Popup: Select existing company → Dashboard ────────────
  const handleSelectCompany = useCallback(() => {
    if (!selectedCompany) { return }
    // Store selected company name
    localStorage.setItem('selectedCompany', selectedCompany)
    localStorage.setItem('company_name', selectedCompany)
    navigate('/')
  }, [selectedCompany, navigate])

  // ── Popup: Create new company → General Info ─────────────
  const handleCreateCompany = useCallback(() => {
    navigate('/general-info')
  }, [navigate])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg">

        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
          User Authentication
        </h2>

        {/* Error */}
        {error && (
          <div className="mb-4 px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-medium">
            {error}
          </div>
        )}

        {/* CAPTCHA verified badge */}
        {captchaVerified && (
          <div className="mb-4 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-medium">
            ✅ CAPTCHA verified — you can now login
          </div>
        )}

        {/* User ID */}
        <div className="mb-4">
          <input type="text" placeholder="User ID" value={userid}
            onChange={e => setUserid(e.target.value)} disabled={loading}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-50" />
        </div>

        {/* Password */}
        <div className="mb-2">
          <input type="password" placeholder="Password" value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && captchaVerified && handleLogin()}
            disabled={loading}
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-50" />
        </div>

        {/* Forgot */}
        <div className="text-right mb-4">
          <button className="text-sm text-blue-600 hover:underline">Forgot password?</button>
        </div>

        {/* CAPTCHA */}
        <div className="flex items-center gap-2 mb-3">
          <span className="px-3 py-2 bg-gray-200 rounded font-mono font-bold tracking-widest select-none text-gray-700 text-lg min-w-24 text-center"
            style={{ letterSpacing: '0.25em', fontStyle: 'italic' }}>
            {captchaText}
          </span>
          <button onClick={refreshCaptcha}
            className="px-2 py-2 bg-gray-300 rounded hover:bg-gray-400 transition-colors text-lg"
            title="Refresh CAPTCHA">↻</button>
          <input type="text" placeholder="Enter CAPTCHA" value={captchaInput}
            onChange={e => { setCaptchaInput(e.target.value); setCaptchaVerified(false) }}
            onKeyDown={e => e.key === 'Enter' && handleVerify()}
            disabled={captchaVerified}
            className={`flex-1 p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none
              ${captchaVerified ? 'bg-green-50 border-green-400' : ''}`} />
        </div>

        {/* Verify button */}
        <button onClick={handleVerify} disabled={captchaVerified || loading}
          className={`w-full py-2 rounded-lg mb-4 font-medium transition-colors
            ${captchaVerified ? 'bg-green-500 text-white cursor-default' : 'bg-blue-600 text-white hover:bg-blue-700'}
            disabled:opacity-70`}>
          {captchaVerified ? '✅ CAPTCHA Verified' : 'VERIFY'}
        </button>

        {/* Login + New User */}
        <div className="flex gap-3">
          <button onClick={handleLogin} disabled={loading || !captchaVerified}
            className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700
              transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium">
            {loading ? 'Logging in...' : 'Login'}
          </button>
          <button onClick={() => navigate('/register')} disabled={loading}
            className="flex-1 border border-gray-400 py-2 rounded-lg hover:bg-gray-100 transition-colors">
            NEW USER*
          </button>
        </div>

      </div>

      {/* ── Company Selection Popup ─────────────────────── */}
      {showPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4">

            {/* Header */}
            <div className="text-center mb-6">
              <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">🏢</span>
              </div>
              <h3 className="text-xl font-bold text-gray-800">Welcome!</h3>
              <p className="text-sm text-gray-500 mt-1">Select or create your company</p>
            </div>

            {/* CIN Info */}
            <div className="bg-gray-50 rounded-lg p-4 mb-5 border border-gray-200">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500 font-medium">CIN Number</span>
                <span className="text-sm font-bold text-blue-600">{companyInfo.cin}</span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-sm text-gray-500 font-medium">User ID</span>
                <span className="text-sm font-bold text-gray-800">{companyInfo.name}</span>
              </div>
            </div>

            {/* Dropdown — existing companies */}
            {companies.length > 0 && (
              <div className="mb-5">
                <label className="text-sm font-medium text-gray-600 block mb-2">
                  Select Existing Company
                </label>
                <select
                  value={selectedCompany}
                  onChange={e => setSelectedCompany(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2
                    focus:ring-blue-500 outline-none bg-white text-sm"
                >
                  <option value="">-- Select Company --</option>
                  {companies.map(c => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>

                {/* Go to Dashboard */}
                <button
                  onClick={handleSelectCompany}
                  disabled={!selectedCompany}
                  className="w-full mt-3 py-2.5 bg-blue-600 text-white font-semibold rounded-lg
                    hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Go to Dashboard →
                </button>
              </div>
            )}

            {/* Divider */}
            {companies.length > 0 && (
              <div className="flex items-center gap-3 mb-5">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-xs text-gray-400 font-medium">OR</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>
            )}

            {/* Create Company button */}
            <button
              onClick={handleCreateCompany}
              className="w-full py-2.5 bg-green-600 text-white font-semibold rounded-lg
                hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
            >
              <span>➕</span>
              Create Company
            </button>

            <p className="text-xs text-gray-400 text-center mt-3">
              You'll be redirected to General Information setup
            </p>

          </div>
        </div>
      )}

    </div>
  )
}

export default Login