import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { IconHeart, IconBed, IconBath, IconRuler, IconHome } from '../components/Icons'

const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8765'

const getImageUrl = (path) => {
  if (!path) return null
  if (path.startsWith('http')) return path
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${apiBaseUrl}${normalizedPath}`
}

function Favorites() {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/favorites')
      .then(({ data }) => setFavorites(data.favorites))
      .finally(() => setLoading(false))
  }, [])

  const removeFavorite = async (id) => {
    await api.delete(`/favorites/${id}`)
    setFavorites((current) => current.filter((favorite) => favorite.id !== id))
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900 text-slate-300">
        <div className="flex items-center gap-3">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
          Loading favorites…
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-slate-900 p-6 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white">My Favorites</h1>
        <p className="mt-1 text-slate-400">{favorites.length} saved listing{favorites.length === 1 ? '' : 's'}</p>
      </header>

      {favorites.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <IconHeart className="h-10 w-10 text-slate-600" />
          <p className="text-slate-300">You have not saved any listings yet.</p>
          <Link to="/listings" className="text-sm font-medium text-emerald-400 hover:underline">Browse listings</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {favorites.map(({ id, listing }) => {
            const images = listing.listing_images || []
            const primaryImage = images.find((image) => image.is_primary) || images[0]

            return (
              <article key={id} className="relative overflow-hidden rounded-2xl bg-slate-800 shadow-lg shadow-black/10 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/30">
                <Link to={`/listings/${listing.id}`} className="group block">
                  <div className="relative h-44 overflow-hidden">
                    {(() => {
                      const imageUrl = listing.image_url || primaryImage?.image_path
                      const src = getImageUrl(imageUrl)
                      return src ? (
                        <img
                          src={src}
                          alt={listing.title}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-700 to-slate-800 text-slate-500">
                          <IconHome className="h-10 w-10" />
                        </div>
                      )
                    })()}

                    {listing.listing_type && (
                      <span className="absolute left-3 top-3 rounded-full bg-slate-900/75 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-300 backdrop-blur">
                        {listing.listing_type === 'rent' ? 'For rent' : 'For sale'}
                      </span>
                    )}
                  </div>

                  <div className="p-5">
                    <p className="text-2xl font-bold text-emerald-400">
                      KES {Number(listing.price).toLocaleString()}
                      {listing.listing_type === 'rent' && <span className="ml-1 text-sm font-medium text-slate-400">/ month</span>}
                    </p>
                    <h2 className="mt-1 truncate text-lg font-semibold text-white group-hover:text-emerald-300">{listing.title}</h2>
                    <p className="mt-0.5 text-sm text-slate-400">{listing.neighborhood}, {listing.city}</p>

                    {(listing.bedrooms || listing.bathrooms || listing.size_sqft) && (
                      <div className="mt-4 flex items-center gap-5 border-t border-slate-700/70 pt-4">
                        {listing.bedrooms != null && (
                          <div className="flex items-center gap-1.5 text-sm text-slate-300">
                            <IconBed className="h-4 w-4 text-slate-500" />{listing.bedrooms}
                          </div>
                        )}
                        {listing.bathrooms != null && (
                          <div className="flex items-center gap-1.5 text-sm text-slate-300">
                            <IconBath className="h-4 w-4 text-slate-500" />{listing.bathrooms}
                          </div>
                        )}
                        {listing.size_sqft != null && (
                          <div className="flex items-center gap-1.5 text-sm text-slate-300">
                            <IconRuler className="h-4 w-4 text-slate-500" />{Number(listing.size_sqft).toLocaleString()} sqft
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </Link>

                <div className="border-t border-slate-700/70 px-5 py-4">
                  <button
                    onClick={() => removeFavorite(id)}
                    className="w-full rounded-full bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-400"
                  >
                    Remove from favorites
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </main>
  )
}

export default Favorites
