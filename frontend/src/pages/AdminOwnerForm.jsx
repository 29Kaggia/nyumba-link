import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

function AdminOwnerForm() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [owners, setOwners] = useState([])
  const [loadingOwners, setLoadingOwners] = useState(true)

  const loadOwners = async () => {
    try {
      const { data } = await api.get('/users/owners')
      setOwners(data.owners || [])
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load owner accounts.')
    } finally {
      setLoadingOwners(false)
    }
  }

  useEffect(() => {
    loadOwners()
  }, [])

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage('')
    setError('')
    setSubmitting(true)

    try {
      const payload = {
        ...form,
        role: 'owner',
      }

      const response = await api.post('/users/signup', payload)
      if (response.data?.success) {
        setMessage('Owner account created successfully.')
        setForm({ name: '', email: '', phone: '', password: '' })
        loadOwners()
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create owner account.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 p-6 md:p-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-400">Admin tools</p>
          <h1 className="mt-2 text-3xl font-bold text-white">Create owner account</h1>
          <p className="mt-2 text-slate-400">Add a new listing owner who can manage their own listings from the owner dashboard.</p>
        </div>
        <Link to="/admin" className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-medium text-slate-200 hover:border-emerald-400 hover:text-emerald-300">
          Back to dashboard
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl rounded-2xl border border-slate-700 bg-slate-800 p-6 shadow-xl shadow-black/20">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm text-slate-300">
            <span className="mb-2 block">Full name</span>
            <input name="name" value={form.name} onChange={handleChange} required className="w-full rounded-lg border border-slate-600 bg-slate-700 p-3 text-white" />
          </label>

          <label className="block text-sm text-slate-300">
            <span className="mb-2 block">Email</span>
            <input type="email" name="email" value={form.email} onChange={handleChange} required className="w-full rounded-lg border border-slate-600 bg-slate-700 p-3 text-white" />
          </label>

          <label className="block text-sm text-slate-300">
            <span className="mb-2 block">Phone</span>
            <input name="phone" value={form.phone} onChange={handleChange} className="w-full rounded-lg border border-slate-600 bg-slate-700 p-3 text-white" />
          </label>

          <label className="block text-sm text-slate-300">
            <span className="mb-2 block">Password</span>
            <input type="password" name="password" value={form.password} onChange={handleChange} required className="w-full rounded-lg border border-slate-600 bg-slate-700 p-3 text-white" />
          </label>
        </div>

        {message && <p className="mt-4 rounded-lg bg-emerald-900/40 p-3 text-sm text-emerald-300">{message}</p>}
        {error && <p className="mt-4 rounded-lg bg-red-900/40 p-3 text-sm text-red-200">{error}</p>}

        <button disabled={submitting} className="mt-6 rounded-lg bg-emerald-500 px-5 py-3 font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-60">
          {submitting ? 'Creating…' : 'Create owner'}
        </button>
      </form>

      <section className="mt-8 max-w-2xl rounded-2xl border border-slate-700 bg-slate-800 shadow-xl shadow-black/20">
        <div className="border-b border-slate-700 p-6">
          <h2 className="text-xl font-semibold text-white">Owner accounts</h2>
          <p className="mt-1 text-sm text-slate-400">{owners.length} owner{owners.length === 1 ? '' : 's'} can manage listings.</p>
        </div>

        {loadingOwners ? (
          <p className="p-6 text-slate-400">Loading owners…</p>
        ) : owners.length === 0 ? (
          <p className="p-6 text-slate-400">No owner accounts yet.</p>
        ) : (
          <ul className="divide-y divide-slate-700">
            {owners.map((owner) => (
              <li key={owner.id} className="p-5">
                <p className="font-semibold text-white">{owner.name}</p>
                <p className="mt-1 break-words text-sm text-slate-300">{owner.email}</p>
                {owner.phone && <p className="mt-1 text-sm text-slate-400">{owner.phone}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default AdminOwnerForm
