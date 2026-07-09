// Path: src/components/user/Register.tsx
// ============================================================

import { useState, useCallback } from "react"
import { useNavigate } from "react-router-dom"

interface Step1 {
  cin: string
  userid: string
  password: string
  email: string
}

interface Step2 {
  company_name: string
  corporate_address: string
  registered_address: string
  pan: string
  countryCode: string
  phone: string
}

const Register = () => {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [step1, setStep1] = useState<Step1>({ cin: '', userid: '', password: '', email: '' })
  const [step2, setStep2] = useState<Step2>({
    company_name: '', corporate_address: '', registered_address: '',
    pan: '', countryCode: '+91', phone: '',
  })

  const updateStep1 = (field: keyof Step1, value: string) =>
    setStep1(prev => ({ ...prev, [field]: value }))

  const updateStep2 = (field: keyof Step2, value: string) =>
    setStep2(prev => ({ ...prev, [field]: value }))

  // ── Step 1 validation ────────────────────────────────────
  const handleNext = useCallback(() => {
    setError('')
    if (!step1.cin || !step1.userid || !step1.password || !step1.email) {
      setError('Please fill in all fields.')
      return
    }
    if (!/\S+@\S+\.\S+/.test(step1.email)) {
      setError('Please enter a valid email.')
      return
    }
    setStep(2)
  }, [step1])

  // ── Step 2 — Save to backend ─────────────────────────────
  const handleSave = useCallback(async () => {
    setError('')
    if (!step2.company_name || !step2.phone) {
      setError('Company Name and Phone are required.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/users/register/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cin: step1.cin,
          userid: step1.userid,
          password: step1.password,
          email: step1.email,
          phone: `${step2.countryCode}${step2.phone}`,
          company_name: step2.company_name,
          corporate_address: step2.corporate_address,
          registered_address: step2.registered_address,
          pan: step2.pan,
        }),
      })
      const data = await res.json()

      if (res.ok && data.message) {
        alert('Registration successful! Please login.')
        navigate('/login')
      } else {
        setError(data.error || 'Registration failed. Please try again.')
      }
    } catch {
      setError('Network error. Please check if backend is running.')
    } finally {
      setLoading(false)
    }
  }, [step1, step2, navigate])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg">

        <h2 className="text-2xl font-bold text-center mb-2 text-gray-800">
          New User Registration
        </h2>

        {/* Step indicator */}
        <div className="flex justify-center gap-2 mb-6">
          {[1, 2].map(s => (
            <div key={s} className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold
              ${step === s ? 'bg-blue-600 text-white' : step > s ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
              {step > s ? '✓' : s}
            </div>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 px-4 py-2 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <>
            <input type="text" placeholder="CIN" value={step1.cin}
              onChange={e => updateStep1('cin', e.target.value)}
              className="w-full p-3 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 outline-none" />
            <input type="text" placeholder="User ID" value={step1.userid}
              onChange={e => updateStep1('userid', e.target.value)}
              className="w-full p-3 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 outline-none" />
            <input type="password" placeholder="Password" value={step1.password}
              onChange={e => updateStep1('password', e.target.value)}
              className="w-full p-3 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 outline-none" />
            <input type="email" placeholder="Email" value={step1.email}
              onChange={e => updateStep1('email', e.target.value)}
              className="w-full p-3 border rounded-lg mb-6 focus:ring-2 focus:ring-blue-500 outline-none" />
            <div className="flex gap-3">
              <button onClick={() => navigate('/login')}
                className="flex-1 border border-gray-400 py-2 rounded-lg hover:bg-gray-100">
                Back to Login
              </button>
              <button onClick={handleNext}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
                NEXT
              </button>
            </div>
          </>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <>
            <input type="text" placeholder="Company Name" value={step2.company_name}
              onChange={e => updateStep2('company_name', e.target.value)}
              className="w-full p-3 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 outline-none" />
            <input type="text" placeholder="Corporate Address" value={step2.corporate_address}
              onChange={e => updateStep2('corporate_address', e.target.value)}
              className="w-full p-3 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 outline-none" />
            <input type="text" placeholder="Registered Address" value={step2.registered_address}
              onChange={e => updateStep2('registered_address', e.target.value)}
              className="w-full p-3 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 outline-none" />
            <input type="text" placeholder="PAN No." value={step2.pan}
              onChange={e => updateStep2('pan', e.target.value)}
              className="w-full p-3 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 outline-none" />

            <div className="flex gap-2 mb-6">
              <select value={step2.countryCode}
                onChange={e => updateStep2('countryCode', e.target.value)}
                className="border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                <option>+91</option>
                <option>+1</option>
                <option>+44</option>
              </select>
              <input type="tel" placeholder="Phone" value={step2.phone}
                onChange={e => updateStep2('phone', e.target.value)}
                className="flex-1 p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(1)}
                className="flex-1 border border-gray-400 py-2 rounded-lg hover:bg-gray-100">
                BACK
              </button>
              <button onClick={handleSave} disabled={loading}
                className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50">
                {loading ? 'Saving...' : 'SAVE'}
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  )
}

export default Register