import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('admin@househunt.co.ke')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const { data } = await api.post('/users/login', { email, password })
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      if (data.user.role === 'admin') {
        navigate('/admin')
      } else if (data.user.role === 'owner') {
        navigate('/owner-dashboard')
      } else {
        navigate('/')
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to sign in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-5 rounded-xl bg-slate-800 p-8 text-white shadow-xl">
        <div>
          <h1 className="text-3xl font-bold text-emerald-400">Sign in</h1>
          <p className="mt-2 text-slate-300">Sign in to access your Nyumba Link account.</p>
        </div>

        {error && <p className="rounded bg-red-900/50 p-3 text-red-200">{error}</p>}

        <label className="block space-y-1">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-lg border border-slate-600 bg-slate-700 p-3"
            required
          />
        </label>

        <label className="block space-y-1">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-lg border border-slate-600 bg-slate-700 p-3"
            required
          />
        </label>

        <button disabled={submitting} className="w-full rounded-lg bg-emerald-500 p-3 font-medium hover:bg-emerald-600 disabled:opacity-60">
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="text-center text-sm text-slate-300">New to Nyumba Link? <Link to="/signup" className="text-emerald-400 hover:underline">Create an account</Link></p>
      </form>
    </main>
  )
}

export default Login
