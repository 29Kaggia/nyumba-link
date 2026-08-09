import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

const statusClasses = {
  pending: 'bg-amber-500/15 text-amber-200',
  approved: 'bg-emerald-500/15 text-emerald-200',
  declined: 'bg-red-500/15 text-red-200',
  rescheduled: 'bg-sky-500/15 text-sky-200',
}

function ViewingRequests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/viewing-requests')
      .then(({ data }) => setRequests(data.requests || []))
      .catch((error) => console.error('Could not load viewing requests:', error))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-slate-900 text-slate-300">Loading viewing requests…</div>

  return (
    <main className="min-h-screen bg-slate-900 p-6 text-white md:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-400">Tenant dashboard</p>
      <h1 className="mt-2 text-3xl font-bold">My viewing requests</h1>
      <p className="mt-2 text-slate-400">Follow up on the viewings you have requested.</p>

      <div className="mt-8 space-y-4">
        {requests.map((request) => (
          <article key={request.id} className="rounded-2xl border border-slate-700 bg-slate-800 p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <Link to={`/listings/${request.listing.id}`} className="text-lg font-semibold text-white hover:text-emerald-300">{request.listing.title}</Link>
                <p className="mt-1 text-sm text-slate-400">Requested for {new Date(request.preferred_at).toLocaleString()}</p>
              </div>
              <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${statusClasses[request.status] || statusClasses.pending}`}>{request.status}</span>
            </div>
            {request.message && <p className="mt-4 rounded-xl bg-slate-700/60 p-3 text-sm text-slate-300">“{request.message}”</p>}
          </article>
        ))}
      </div>

      {requests.length === 0 && <div className="mt-8 rounded-2xl border border-dashed border-slate-700 bg-slate-800/60 p-10 text-center text-slate-400">You have not requested any viewings yet. <Link to="/listings" className="font-semibold text-emerald-400 hover:underline">Browse listings</Link></div>}
    </main>
  )
}

export default ViewingRequests
