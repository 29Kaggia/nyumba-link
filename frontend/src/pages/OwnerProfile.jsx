import { useEffect, useState } from 'react'
import api from '../api/axios'

function OwnerProfile() {
  const [form, setForm] = useState({ email: '', phone: '' })
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    api.get('/users/profile')
      .then(({ data }) => {
        const profile = data.user || {}
        setName(profile.name || '')
        setForm({ email: profile.email || '', phone: profile.phone || '' })
      })
      .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load your profile.'))
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const { data } = await api.patch('/users/profile', form)
      const updatedUser = data.user
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}')
      localStorage.setItem('user', JSON.stringify({ ...storedUser, email: updatedUser.email, name: updatedUser.name }))
      setForm({ email: updatedUser.email || '', phone: updatedUser.phone || '' })
      setSuccess(data.message || 'Contact details updated.')
    } catch (requestError) {
      const errors = requestError.response?.data?.user?.errors || {}
      const validationMessage = Object.values(errors).flatMap((fieldErrors) => Object.values(fieldErrors)).find(Boolean)
      setError(validationMessage || requestError.response?.data?.message || 'Unable to update your profile.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-900 text-slate-300">Loading profile…</div>
  }

  return (
    <main className="min-h-screen bg-slate-900 p-6 text-white md:p-8">
      <div className="max-w-xl">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-400">Owner profile</p>
        <h1 className="mt-2 text-3xl font-bold">Your contact details</h1>
        <p className="mt-2 text-slate-400">These details are shown to tenants on your listing pages.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5 rounded-2xl border border-slate-700 bg-slate-800 p-6 shadow-xl shadow-black/15">
          <div className="rounded-xl bg-slate-700/50 px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-slate-400">Account name</p>
            <p className="mt-1 font-medium text-white">{name}</p>
          </div>

          {error && <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">{error}</div>}
          {success && <div role="status" className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">{success}</div>}

          <label className="block space-y-2 text-sm font-medium text-slate-200">
            Email address
            <input type="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} className="w-full rounded-xl border border-slate-600 bg-slate-900 px-4 py-3 text-white outline-none focus:border-emerald-400" required />
          </label>

          <label className="block space-y-2 text-sm font-medium text-slate-200">
            Phone number
            <input type="tel" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} placeholder="e.g. +254 700 000 000" className="w-full rounded-xl border border-slate-600 bg-slate-900 px-4 py-3 text-white outline-none focus:border-emerald-400" />
          </label>

          <button type="submit" disabled={saving} className="rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60">
            {saving ? 'Saving…' : 'Save contact details'}
          </button>
        </form>
      </div>
    </main>
  )
}

export default OwnerProfile
