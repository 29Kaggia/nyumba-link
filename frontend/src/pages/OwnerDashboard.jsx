import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8765'

const getImageUrl = (path) => {
  if (!path) return null
  if (path.startsWith('http')) return path
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${apiBaseUrl}${normalizedPath}`
}

function OwnerDashboard() {
  const [listings, setListings] = useState([])
  const [viewingRequests, setViewingRequests] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchListings = () => {
    api.get('/listings/owner-dashboard')
      .then((response) => {
        setListings(response.data.listings || [])
        setLoading(false)
      })
      .catch((error) => {
        console.error(error)
        setLoading(false)
      })
    api.get('/viewing-requests')
      .then(({ data }) => setViewingRequests(data.requests || []))
      .catch((error) => console.error('Could not load viewing requests:', error))
  }

  useEffect(() => {
    fetchListings()
  }, [])

  const handleDelete = async (listing) => {
    if (!window.confirm(`Delete “${listing.title}”? This cannot be undone.`)) return

    try {
      await api.delete(`/listings/${listing.id}`)
      setListings((current) => current.filter((item) => item.id !== listing.id))
    } catch (error) {
      console.error('Could not delete listing:', error.response?.data || error)
      window.alert('Unable to delete this listing. Please try again.')
    }
  }

  const updateViewingRequest = async (requestId, status) => {
    try {
      await api.patch(`/viewing-requests/${requestId}`, { status })
      setViewingRequests((current) => current.map((request) => request.id === requestId ? { ...request, status } : request))
    } catch (error) {
      console.error('Could not update viewing request:', error.response?.data || error)
      window.alert('Unable to update this viewing request. Please try again.')
    }
  }

  const summary = useMemo(() => {
    const vacant = listings.reduce((total, listing) => total + Number(listing.vacant_units || 0), 0)
    return {
      totalListings: listings.length,
      vacantUnits: vacant,
    }
  }, [listings])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900 text-slate-300">
        <div className="flex items-center gap-3">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
          Loading your listings…
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 p-6 md:p-8">
      <header className="mb-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-400">Owner dashboard</p>
            <h1 className="mt-2 text-3xl font-bold text-white">Your listings at a glance</h1>
            <p className="mt-2 text-slate-400">Track every listing you manage and see how many units are currently vacant.</p>
          </div>
          <Link
            to="/owner-dashboard/add"
            className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-950/30 transition hover:bg-emerald-600"
          >
            + Add listing
          </Link>
        </div>
      </header>

      <section className="mb-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-700 bg-slate-800/80 p-5">
          <p className="text-sm text-slate-400">Listings managed</p>
          <p className="mt-2 text-3xl font-semibold text-white">{summary.totalListings}</p>
        </div>
        <div className="rounded-2xl border border-slate-700 bg-slate-800/80 p-5">
          <p className="text-sm text-slate-400">Vacant units</p>
          <p className="mt-2 text-3xl font-semibold text-emerald-400">{summary.vacantUnits}</p>
        </div>
        <div className="rounded-2xl border border-slate-700 bg-slate-800/80 p-5">
          <p className="text-sm text-slate-400">Status focus</p>
          <p className="mt-2 text-lg font-semibold text-white">Available listings first</p>
        </div>
      </section>

      <section className="mb-8 rounded-2xl border border-slate-700 bg-slate-800/80 p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-400">Viewing requests</p>
            <h2 className="mt-1 text-xl font-semibold text-white">Tenants interested in your properties</h2>
          </div>
          <span className="rounded-full bg-slate-700 px-3 py-1 text-sm text-slate-200">{viewingRequests.length}</span>
        </div>
        {viewingRequests.length > 0 ? <div className="mt-5 space-y-3">{viewingRequests.map((request) => (
          <div key={request.id} className="rounded-xl bg-slate-700/50 p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="font-semibold text-white">{request.tenant.name} <span className="font-normal text-slate-400">requested {request.listing.title}</span></p>
                <p className="mt-1 text-sm text-slate-300">Preferred: {new Date(request.preferred_at).toLocaleString()}</p>
                <p className="text-sm text-slate-400">{request.tenant.email}{request.tenant.phone ? ` · ${request.tenant.phone}` : ''}</p>
                {request.message && <p className="mt-3 text-sm text-slate-300">“{request.message}”</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-amber-500/15 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-amber-200">{request.status}</span>
                {request.status === 'pending' && <><button type="button" onClick={() => updateViewingRequest(request.id, 'approved')} className="rounded-full bg-emerald-500 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-600">Approve</button><button type="button" onClick={() => updateViewingRequest(request.id, 'rescheduled')} className="rounded-full border border-sky-400/50 px-3 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-400/10">Reschedule</button><button type="button" onClick={() => updateViewingRequest(request.id, 'declined')} className="rounded-full border border-red-400/50 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-400/10">Decline</button></>}
              </div>
            </div>
          </div>
        ))}</div> : <p className="mt-4 text-sm text-slate-400">No viewing requests yet.</p>}
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        {listings.map((listing) => {
          const images = listing.listing_images || []
          const primaryImage = images.find((image) => image.is_primary) || images[0]
          const imageUrl = getImageUrl(listing.image_url || primaryImage?.image_path)
          const vacantUnits = Number(listing.vacant_units || 0)

          return (
            <div key={listing.id} className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-800 shadow-lg shadow-black/15">
              <div className="flex flex-col gap-4 p-5 md:flex-row">
                <div className="h-36 w-full overflow-hidden rounded-xl md:w-44">
                  {imageUrl ? (
                    <img src={imageUrl} alt={listing.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-slate-700 text-slate-400">No image</div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-semibold text-white">{listing.title}</h2>
                      <p className="mt-1 text-sm text-slate-400">{listing.neighborhood}, {listing.city}</p>
                    </div>
                    <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-300">
                      {listing.status || 'available'}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-slate-700/60 p-3">
                      <p className="text-xs uppercase tracking-wide text-slate-400">Vacant units</p>
                      <p className="mt-2 text-2xl font-semibold text-white">{vacantUnits}</p>
                    </div>
                    <div className="rounded-xl bg-slate-700/60 p-3">
                      <p className="text-xs uppercase tracking-wide text-slate-400">Price</p>
                      <p className="mt-2 text-2xl font-semibold text-emerald-400">KES {Number(listing.price).toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <Link to={`/listings/${listing.id}`} className="text-sm font-semibold text-emerald-400 hover:underline">
                      View full details
                    </Link>
                    <span className="text-slate-600">•</span>
                    <Link to={`/owner-dashboard/edit/${listing.id}`} className="text-sm font-semibold text-slate-200 hover:text-white hover:underline">
                      Edit
                    </Link>
                    <span className="text-slate-600">•</span>
                    <button
                      type="button"
                      onClick={() => handleDelete(listing)}
                      className="text-sm font-semibold text-red-300 hover:text-red-200 hover:underline"
                    >
                      Delete
                    </button>
                    <span className="text-slate-600">•</span>
                    <span className="text-sm text-slate-400">{listing.listing_type === 'rent' ? 'For rent' : 'For sale'}</span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {listings.length === 0 && (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-700 bg-slate-800/60 p-10 text-center text-slate-400">
          <p>You do not have any listings yet.</p>
          <Link to="/owner-dashboard/add" className="mt-4 inline-block font-semibold text-emerald-400 hover:text-emerald-300 hover:underline">
            Add your first listing
          </Link>
        </div>
      )}
    </div>
  )
}

export default OwnerDashboard
