import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'

function Signup() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const updateField = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      await api.post('/users/signup', {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      })
      navigate('/login')
    } catch (requestError) {
      const errors = requestError.response?.data?.errors
      setError(errors?.email?.unique || requestError.response?.data?.message || 'Unable to create your account.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-5 rounded-xl bg-slate-800 p-8 text-white shadow-xl">
        <div>
          <h1 className="text-3xl font-bold text-emerald-400">Create an account</h1>
          <p className="mt-2 text-slate-300">Join Nyumba Link to save your favorite properties.</p>
        </div>

        {error && <p className="rounded bg-red-900/50 p-3 text-red-200">{error}</p>}

        <input name="name" value={form.name} onChange={updateField} placeholder="Full name" className="w-full rounded-lg border border-slate-600 bg-slate-700 p-3" required />
        <input name="email" type="email" value={form.email} onChange={updateField} placeholder="Email address" className="w-full rounded-lg border border-slate-600 bg-slate-700 p-3" required />
        <input name="phone" type="tel" value={form.phone} onChange={updateField} placeholder="Phone number (optional)" className="w-full rounded-lg border border-slate-600 bg-slate-700 p-3" />
        <input name="password" type="password" value={form.password} onChange={updateField} placeholder="Password (at least 8 characters)" minLength="8" className="w-full rounded-lg border border-slate-600 bg-slate-700 p-3" required />
        <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={updateField} placeholder="Confirm password" minLength="8" className="w-full rounded-lg border border-slate-600 bg-slate-700 p-3" required />

        <button disabled={submitting} className="w-full rounded-lg bg-emerald-500 p-3 font-medium hover:bg-emerald-600 disabled:opacity-60">
          {submitting ? 'Creating account…' : 'Sign up'}
        </button>
        <p className="text-center text-sm text-slate-300">Already have an account? <Link to="/login" className="text-emerald-400 hover:underline">Log in</Link></p>
      </form>
    </main>
  )
}

export default Signup
