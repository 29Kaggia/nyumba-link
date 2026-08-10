import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../api/axios'
import { IconHeart, IconBed, IconBath, IconRuler, IconArrowLeft, IconArrowRight, IconMail, IconHome } from '../components/Icons'

const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8765'

const getImageUrl = (path) => {
  if (!path) return null
  if (path.startsWith('http')) return path
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${apiBaseUrl}${normalizedPath}`
}

const parseStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null')
  } catch {
    return null
  }
}

const getMapEmbedUrl = (latitude, longitude) => {
  if (latitude == null || longitude == null) return null
  const lat = Number(latitude)
  const lon = Number(longitude)
  if (Number.isNaN(lat) || Number.isNaN(lon)) return null
  return `https://maps.google.com/maps?q=${lat},${lon}&z=15&output=embed`
}

function ListingDetails() {
  const { id } = useParams()
  const [listing, setListing] = useState(null)
  const [favoriteListingIds, setFavoriteListingIds] = useState([])
  const [imageUnavailable, setImageUnavailable] = useState(false)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [loadError, setLoadError] = useState('')
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [showContactFallback, setShowContactFallback] = useState(false)
  const [showViewingForm, setShowViewingForm] = useState(false)
  const [viewingForm, setViewingForm] = useState({ preferred_at: '', message: '' })
  const [viewingRequestError, setViewingRequestError] = useState('')
  const [viewingRequestSuccess, setViewingRequestSuccess] = useState('')
  const [submittingViewingRequest, setSubmittingViewingRequest] = useState(false)
  const user = parseStoredUser()

  useEffect(() => {
    api.get(`/listings/${id}`)
      .then(({ data }) => setListing(data.listing))
      .catch((error) => {
        console.error(error)
        setLoadError('Unable to load that listing. Please try again.')
      })

    if (user?.role === 'tenant') {
      api.get('/favorites')
        .then(({ data }) => setFavoriteListingIds(data.favorites.map((favorite) => favorite.listing_id)))
        .catch((error) => console.error('Could not load favorites:', error))
    }
  }, [id, user?.role])

  const saveFavorite = async () => {
    await api.post('/favorites', { listing_id: listing.id })
    setFavoriteListingIds((current) => [...current, listing.id])
  }

  useEffect(() => {
    setSelectedImageIndex(0)
  }, [listing?.id])

  useEffect(() => {
    setImageUnavailable(false)
  }, [selectedImageIndex, listing?.id])

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900 text-slate-300">
        <div className="rounded-3xl border border-slate-700 bg-slate-800/90 p-8 text-center">
          <p className="mb-4 text-lg font-semibold text-white">{loadError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-full bg-emerald-500 px-5 py-3 text-sm font-medium text-white hover:bg-emerald-600"
          >
            Reload page
          </button>
        </div>
      </div>
    )
  }

  if (!listing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900 text-slate-300">
        <div className="flex items-center gap-3">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
          Loading listing…
        </div>
      </div>
    )
  }

  const images = listing.listing_images || []
  const primaryImage = images.find((image) => image.is_primary) || images[0]
  const isSaved = favoriteListingIds.includes(listing.id)
  const mapEmbedUrl = getMapEmbedUrl(listing.latitude, listing.longitude)

  const listingImageUrls = images
    .map((image) => getImageUrl(image.image_path))
    .filter(Boolean)

  if (listingImageUrls.length === 0 && listing.image_url) {
    listingImageUrls.push(getImageUrl(listing.image_url))
  }

  const galleryImages = listingImageUrls.length > 0 ? listingImageUrls : [getImageUrl(primaryImage?.image_path)]
  const selectedImage = galleryImages[selectedImageIndex] || galleryImages[0]
  const hasGalleryNavigation = galleryImages.length > 1

  const showPreviousImage = () => {
    setSelectedImageIndex((current) => (current - 1 + galleryImages.length) % galleryImages.length)
  }

  const showNextImage = () => {
    setSelectedImageIndex((current) => (current + 1) % galleryImages.length)
  }

  const contactName = listing.admin?.name || 'Nyumba Link Team'
  const contactEmail = listing.admin?.email || 'kaggiawaiyura@gmail.com'
  const contactPhone = listing.admin?.phone || ''
  const contactInitials = contactName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name[0])
    .join('')
    .toUpperCase()

  const buildViewingEmail = () => {
    const subject = `Viewing request: ${listing.title}`
    const body = `Hello ${contactName},\n\nI would like to request a viewing for: ${listing.title} (${listing.neighborhood || 'your area'}, ${listing.city || 'your city'}).\n\nThank you.`

    return `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  const copyEmailToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail)
      setCopiedEmail(true)
      setShowContactFallback(false)
      window.setTimeout(() => setCopiedEmail(false), 2200)
    } catch (error) {
      console.error('Clipboard copy failed:', error)
    }
  }

  const openEmailClient = () => {
    setShowContactFallback(false)
    window.location.href = buildViewingEmail()
    setTimeout(() => setShowContactFallback(true), 1000)
  }

  const submitViewingRequest = async (event) => {
    event.preventDefault()
    setViewingRequestError('')
    setViewingRequestSuccess('')
    setSubmittingViewingRequest(true)
    try {
      const { data } = await api.post('/viewing-requests', { listing_id: listing.id, ...viewingForm })
      setViewingRequestSuccess(data.message || 'Viewing request sent to the owner.')
      setShowViewingForm(false)
    } catch (error) {
      const errors = error.response?.data?.request?.errors || {}
      const validationMessage = Object.values(errors).flatMap((fieldErrors) => Object.values(fieldErrors)).find(Boolean)
      setViewingRequestError(validationMessage || error.response?.data?.message || 'Unable to send your viewing request.')
    } finally {
      setSubmittingViewingRequest(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-900 p-6 pb-16 md:p-8">
      <Link to="/listings" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-emerald-300">
        <IconArrowLeft className="h-4 w-4" /> Back to listings
      </Link>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(360px,0.8fr)] xl:gap-12">
        {/* Gallery */}
        <section>
          <div className="relative h-[340px] overflow-hidden rounded-2xl shadow-xl sm:h-[420px]">
            {selectedImage && !imageUnavailable ? (
              <img
                src={selectedImage}
                alt={listing.title}
                onError={() => setImageUnavailable(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-700 to-slate-800 text-slate-500">
                <div className="text-center">
                  <IconHome className="mx-auto h-12 w-12" />
                  <p className="mt-3 text-sm">Property image coming soon</p>
                </div>
              </div>
            )}

            {hasGalleryNavigation && (
              <>
                <button
                  type="button"
                  onClick={showPreviousImage}
                  aria-label="Previous image"
                  className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/70 p-3 text-slate-200 transition hover:bg-slate-900 hover:text-white"
                >
                  <IconArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={showNextImage}
                  aria-label="Next image"
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/70 p-3 text-slate-200 transition hover:bg-slate-900 hover:text-white"
                >
                  <IconArrowRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3 px-3 sm:px-6">
              {galleryImages.map((src, index) => (
                <button
                  key={`${src}-${index}`}
                  type="button"
                  onClick={() => setSelectedImageIndex(index)}
                  className={`overflow-hidden rounded-2xl border transition ${
                    selectedImageIndex === index ? 'border-emerald-400' : 'border-transparent'
                  } hover:border-emerald-500`}
                >
                  <img src={src} alt={`${listing.title} photo ${index + 1}`} className="h-20 w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-5 rounded-2xl border border-slate-700 bg-slate-800 p-5 shadow-xl shadow-black/15">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-3xl font-bold text-emerald-400">KES {Number(listing.price).toLocaleString()}{listing.listing_type === 'rent' && <span className="ml-1 text-sm font-medium text-slate-400">/ month</span>}</p>
                <p className="mt-1 text-sm text-slate-400">{listing.listing_type === 'rent' ? 'Monthly rent' : 'Asking price'}</p>
              </div>
              <div className="grid grid-cols-3 gap-5 border-t border-slate-700 pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                <div><div className="flex items-center gap-1.5 text-lg font-bold text-white"><IconBed className="h-4 w-4 text-emerald-400" />{listing.bedrooms}</div><p className="mt-1 text-[11px] uppercase tracking-wide text-slate-400">Beds</p></div>
                <div><div className="flex items-center gap-1.5 text-lg font-bold text-white"><IconBath className="h-4 w-4 text-emerald-400" />{listing.bathrooms}</div><p className="mt-1 text-[11px] uppercase tracking-wide text-slate-400">Baths</p></div>
                <div><div className="flex items-center gap-1.5 text-lg font-bold text-white"><IconRuler className="h-4 w-4 text-emerald-400" />{Number(listing.size_sqft).toLocaleString()}</div><p className="mt-1 text-[11px] uppercase tracking-wide text-slate-400">Sq. ft.</p></div>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-5">
            <p className="text-sm font-medium text-emerald-200">Interested in this property?</p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              {user?.role === 'tenant' && <button onClick={saveFavorite} disabled={isSaved} className="flex items-center justify-center gap-2 rounded-full border border-emerald-400/50 px-5 py-3 text-sm font-semibold text-emerald-100 hover:bg-emerald-500/15 disabled:opacity-60"><IconHeart filled={isSaved} className="h-4 w-4" />{isSaved ? 'Saved to favorites' : 'Save favorite'}</button>}
              {user?.role === 'tenant' ? <button type="button" onClick={() => setShowViewingForm((current) => !current)} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-600"><IconMail className="h-4 w-4" /> Request a viewing</button> : <button type="button" onClick={openEmailClient} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-600"><IconMail className="h-4 w-4" /> Contact owner</button>}
            </div>
          </div>

          {viewingRequestError && <p role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-100">{viewingRequestError}</p>}
          {viewingRequestSuccess && <p role="status" className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-100">{viewingRequestSuccess}</p>}
          {showViewingForm && (
            <form onSubmit={submitViewingRequest} className="mt-4 space-y-4 rounded-2xl border border-slate-700 bg-slate-800 p-5">
              <h2 className="font-semibold text-white">Request a viewing</h2>
              <label className="block text-sm text-slate-300">Preferred date and time<input type="datetime-local" min={new Date().toISOString().slice(0, 16)} value={viewingForm.preferred_at} onChange={(event) => setViewingForm((current) => ({ ...current, preferred_at: event.target.value }))} className="mt-2 w-full rounded-xl border border-slate-600 bg-slate-900 px-3 py-2 text-white" required /></label>
              <label className="block text-sm text-slate-300">Message (optional)<textarea value={viewingForm.message} onChange={(event) => setViewingForm((current) => ({ ...current, message: event.target.value }))} maxLength="1000" rows="3" placeholder="Tell the owner anything helpful about your preferred viewing." className="mt-2 w-full rounded-xl border border-slate-600 bg-slate-900 px-3 py-2 text-white" /></label>
              <button disabled={submittingViewingRequest} className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-60">{submittingViewingRequest ? 'Sending…' : 'Send request'}</button>
            </form>
          )}

          <div className="mt-5 rounded-2xl border border-slate-700 bg-slate-800 p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/20 text-sm font-semibold text-emerald-300">{contactInitials || 'HH'}</span><div><p className="font-semibold text-white">{contactName}</p><p className="text-sm text-slate-400">{contactPhone || 'Property owner'}</p></div></div>
              <button type="button" onClick={copyEmailToClipboard} className="rounded-full border border-slate-600 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-400 hover:text-emerald-300">{copiedEmail ? 'Email copied' : 'Copy email'}</button>
            </div>
            {showContactFallback && <div className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-100">Email manually: <span className="font-semibold text-white">{contactEmail}</span></div>}
          </div>
        </section>

        {/* Property information */}
        <section className="xl:sticky xl:top-8 xl:self-start">
          <p className="text-sm font-medium uppercase tracking-wide text-emerald-400">{listing.listing_type === 'rent' ? 'For rent' : 'For sale'} · {listing.property_type}</p>
          <h1 className="mt-1 text-3xl font-bold text-white sm:text-4xl">{listing.title}</h1>
          <p className="mt-2 text-slate-400">{listing.address && `${listing.address}, `}{listing.neighborhood}, {listing.city}</p>

          <div className="mt-7">
            <h2 className="mb-2 text-lg font-semibold text-white">About this property</h2>
            <p className="leading-7 text-slate-300">{listing.description || 'No description has been added yet.'}</p>
          </div>

          {mapEmbedUrl ? (
            <div className="mt-7 overflow-hidden rounded-2xl border border-slate-700 bg-slate-900/80">
              <div className="border-b border-slate-700 bg-slate-800 px-5 py-3">
                <p className="text-sm font-semibold uppercase tracking-wide text-emerald-300">Location</p>
                <p className="mt-1 text-sm text-slate-400">{listing.address ? `${listing.address}, ` : ''}{listing.neighborhood}, {listing.city}</p>
              </div>
              <iframe
                title="Listing location map"
                src={mapEmbedUrl}
                className="h-[220px] w-full border-0"
                loading="lazy"
              />
              <div className="border-t border-slate-700 bg-slate-800 px-5 py-3 text-sm text-slate-400">
                <a
                  href={`https://www.openstreetmap.org/?mlat=${listing.latitude}&mlon=${listing.longitude}#map=16/${listing.latitude}/${listing.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-300 hover:text-emerald-200"
                >
                  View larger map on OpenStreetMap
                </a>
              </div>
            </div>
          ) : (
            <div className="mt-7 rounded-2xl border border-slate-700 bg-slate-800/80 p-5 text-slate-300">
              <p className="text-sm">Location coordinates not available for this listing.</p>
            </div>
          )}

        </section>
      </div>
    </main>
  )
}

export default ListingDetails
