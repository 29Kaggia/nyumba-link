import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { IconHeart, IconBed, IconBath, IconRuler, IconSearch, IconX, IconHome } from '../components/Icons'

const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8765'

const getImageUrl = (path) => {
  if (!path) return null
  if (path.startsWith('http')) return path
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${apiBaseUrl}${normalizedPath}`
}

function Listings() {
  const [listings, setListings] = useState([])
  const [favoriteListingIds, setFavoriteListingIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [listingType, setListingType] = useState('')
  const [propertyType, setPropertyType] = useState('')
  const [neighborhood, setNeighborhood] = useState('')
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    api.get('/listings')
      .then((response) => {
        setListings(response.data.listings)
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
      })

    if (user?.role === 'tenant') {
      api.get('/favorites')
        .then((response) => setFavoriteListingIds(response.data.favorites.map((favorite) => favorite.listing_id)))
        .catch((error) => console.error('Could not load favorites:', error))
    }
  }, [user?.role])

  const saveFavorite = async (listingId) => {
    try {
      await api.post('/favorites', { listing_id: listingId })
      setFavoriteListingIds((current) => [...current, listingId])
    } catch (error) {
      console.error(error.response?.data || error)
    }
  }

  const neighborhoods = [...new Set(listings.map((listing) => listing.neighborhood).filter(Boolean))].sort()
  const filteredListings = listings.filter((listing) => {
    const searchable = [listing.title, listing.description, listing.neighborhood, listing.city, listing.property_type, listing.listing_type]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return searchable.includes(search.toLowerCase())
      && (!listingType || listing.listing_type === listingType)
      && (!propertyType || listing.property_type === propertyType)
      && (!neighborhood || listing.neighborhood === neighborhood)
  })

  const filtersActive = search || listingType || propertyType || neighborhood
  const clearFilters = () => { setSearch(''); setListingType(''); setPropertyType(''); setNeighborhood('') }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-900 text-slate-300">
        <div className="flex items-center gap-3">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
          Loading listings…
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 p-6 md:p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white">Find your next place</h1>
        <p className="mt-1 text-slate-400">{filteredListings.length} listing{filteredListings.length === 1 ? '' : 's'} in Nairobi right now</p>
      </header>

      {/* Pill-shaped filter bar */}
      <section className="mb-8 flex flex-wrap items-center gap-1 rounded-full bg-slate-800 p-1.5 shadow-lg shadow-black/20 md:flex-nowrap">
        <div className="flex min-w-[180px] flex-1 items-center gap-2 rounded-full px-4 py-2.5">
          <IconSearch className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search area or property"
            className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
        </div>

        <span className="hidden h-6 w-px bg-slate-700 md:block" />

        <select
          value={listingType}
          onChange={(event) => setListingType(event.target.value)}
          className="cursor-pointer rounded-full bg-transparent px-4 py-2.5 text-sm text-slate-200 focus:outline-none [&>option]:bg-slate-800"
        >
          <option value="">Rent or sale</option>
          <option value="rent">Rent</option>
          <option value="sale">Sale</option>
        </select>

        <span className="hidden h-6 w-px bg-slate-700 md:block" />

        <select
          value={propertyType}
          onChange={(event) => setPropertyType(event.target.value)}
          className="cursor-pointer rounded-full bg-transparent px-4 py-2.5 text-sm text-slate-200 focus:outline-none [&>option]:bg-slate-800"
        >
          <option value="">Property type</option>
          <option value="apartment">Apartment</option>
          <option value="house">House</option>
          <option value="bedsitter">Bedsitter</option>
          <option value="studio">Studio</option>
        </select>

        <span className="hidden h-6 w-px bg-slate-700 md:block" />

        <select
          value={neighborhood}
          onChange={(event) => setNeighborhood(event.target.value)}
          className="cursor-pointer rounded-full bg-transparent px-4 py-2.5 text-sm text-slate-200 focus:outline-none [&>option]:bg-slate-800"
        >
          <option value="">Neighborhood</option>
          {neighborhoods.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>

        <button
          onClick={clearFilters}
          disabled={!filtersActive}
          aria-label="Clear filters"
          className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-500"
        >
          <IconX className="h-4 w-4" />
        </button>
      </section>

      {/* Listing cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredListings.map((listing) => {
          const images = listing.listing_images || []
          const primaryImage = images.find((image) => image.is_primary) || images[0]
          const isSaved = favoriteListingIds.includes(listing.id)

          return (
            <Link
              key={listing.id}
              to={`/listings/${listing.id}`}
              className="group block overflow-hidden rounded-2xl bg-slate-800 shadow-lg shadow-black/10 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/30"
            >
              <div className="relative h-48 overflow-hidden">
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

                <span className="absolute left-3 top-3 rounded-full bg-slate-900/75 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-300 backdrop-blur">
                  {listing.listing_type === 'rent' ? 'For rent' : 'For sale'}
                </span>

                {user?.role === 'tenant' && (
                  <button
                    onClick={(event) => { event.preventDefault(); event.stopPropagation(); if (!isSaved) saveFavorite(listing.id) }}
                    aria-label={isSaved ? 'Saved to favorites' : 'Save to favorites'}
                    className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur transition ${
                      isSaved ? 'bg-emerald-500 text-white' : 'bg-slate-900/60 text-white hover:bg-slate-900/80'
                    }`}
                  >
                    <IconHeart filled={isSaved} className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="p-5">
                <p className="text-2xl font-bold text-emerald-400">
                  KES {Number(listing.price).toLocaleString()}
                  {listing.listing_type === 'rent' && <span className="ml-1 text-sm font-medium text-slate-400">/ month</span>}
                </p>
                <h3 className="mt-1 truncate text-lg font-semibold text-white group-hover:text-emerald-300">{listing.title}</h3>
                <p className="mt-0.5 text-sm text-slate-400">{listing.neighborhood}, {listing.city}</p>

                <div className="mt-4 flex items-center gap-5 border-t border-slate-700/70 pt-4">
                  <div className="flex items-center gap-1.5 text-sm text-slate-300">
                    <IconBed className="h-4 w-4 text-slate-500" />
                    {listing.bedrooms}
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-slate-300">
                    <IconBath className="h-4 w-4 text-slate-500" />
                    {listing.bathrooms}
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-slate-300">
                    <IconRuler className="h-4 w-4 text-slate-500" />
                    {Number(listing.size_sqft).toLocaleString()} sqft
                  </div>
                </div>
              </div>
            </Link>
          )
        })}
      </div>

      {filteredListings.length === 0 && (
        <div className="mt-16 flex flex-col items-center gap-3 text-center">
          <IconHome className="h-10 w-10 text-slate-600" />
          <p className="text-slate-300">No listings match those filters.</p>
          <button onClick={clearFilters} className="text-sm font-medium text-emerald-400 hover:underline">Clear filters</button>
        </div>
      )}
    </div>
  )
}

export default Listings
