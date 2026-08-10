import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/axios'

const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8765'

const getImageUrl = (path) => {
  if (!path) return null
  if (path.startsWith('http')) return path
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${apiBaseUrl}${normalizedPath}`
}

function ListingForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const isOwner = user?.role === 'owner'
  const [newImages, setNewImages] = useState([])
  const [primaryImageIndex, setPrimaryImageIndex] = useState(null)
  const [existingImages, setExistingImages] = useState([])
  const [isGeocoding, setIsGeocoding] = useState(false)
  const [geocodeError, setGeocodeError] = useState('')
  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [form, setForm] = useState({
    title: '', description: '', price: '', listing_type: 'rent',
    property_type: 'apartment', bedrooms: '', bathrooms: '', size_sqft: '',
    neighborhood: '', city: 'Nairobi', address: '', image_url: '', latitude: '', longitude: '', status: 'available',
    admin_id: 1
  })

  useEffect(() => {
    if (isEdit) {
      api.get(`/listings/${id}`)
        .then(res => {
          const listing = res.data.listing || {}
          setForm({
            title: listing.title || '',
            description: listing.description || '',
            price: listing.price || '',
            listing_type: listing.listing_type || 'rent',
            property_type: listing.property_type || 'apartment',
            bedrooms: listing.bedrooms || '',
            bathrooms: listing.bathrooms || '',
            size_sqft: listing.size_sqft || '',
            neighborhood: listing.neighborhood || '',
            city: listing.city || 'Nairobi',
            address: listing.address || '',
            latitude: listing.latitude || '',
            longitude: listing.longitude || '',
            image_url: listing.image_url || '',
            status: listing.status || 'available',
            admin_id: listing.admin_id || 1,
          })
          setExistingImages(listing.listing_images || [])
        })
        .catch(err => console.error(err))
    }
  }, [id, isEdit])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === 'address' || name === 'neighborhood' || name === 'city' ? { latitude: '', longitude: '' } : {}),
    }))
  }

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || [])
    setNewImages(selectedFiles.map((file) => ({ file, previewUrl: URL.createObjectURL(file) })))
    setPrimaryImageIndex(selectedFiles.length > 0 ? 0 : null)
  }

  useEffect(() => () => {
    newImages.forEach((image) => URL.revokeObjectURL(image.previewUrl))
  }, [newImages])

  const fetchCoordinates = async () => {
    const query = [form.address, form.neighborhood, form.city].filter(Boolean).join(', ')
    if (!query) {
      setGeocodeError('Enter address, neighborhood, or city first.')
      return
    }

    setIsGeocoding(true)
    setGeocodeError('')

    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`)
      const results = await response.json()

      if (!results || results.length === 0) {
        setGeocodeError('Could not determine coordinates from this address.')
        return
      }

      const [location] = results
      setForm((current) => ({
        ...current,
        latitude: location.lat || '',
        longitude: location.lon || '',
      }))
    } catch (error) {
      console.error('Geocoding failed:', error)
      setGeocodeError('Unable to fetch coordinates right now.')
    } finally {
      setIsGeocoding(false)
    }
  }

  const handleRemoveImage = async (imageId) => {
    if (!window.confirm('Are you sure you want to remove this image from the listing?')) {
      return
    }

    try {
      await api.delete(`/listing-images/${imageId}`)
      setExistingImages((current) => current.filter((image) => image.id !== imageId))
    } catch (err) {
      console.error('Could not remove image:', err.response?.data || err)
      setFormError(err.response?.data?.message || 'Unable to remove that photo. Please try again.')
    }
  }

  const handleSetPrimaryImage = async (imageId) => {
    setFormError('')
    try {
      await api.patch(`/listing-images/${imageId}`, { is_primary: true })
      setExistingImages((current) => current.map((image) => ({ ...image, is_primary: image.id === imageId })))
      setPrimaryImageIndex(null)
    } catch (err) {
      console.error('Could not update primary photo:', err.response?.data || err)
      setFormError(err.response?.data?.message || 'Unable to set the primary photo. Please try again.')
    }
  }

  useEffect(() => {
    if (!form.address && !form.neighborhood && !form.city) {
      return
    }

    if (form.latitude || form.longitude) {
      return
    }

    const timeout = setTimeout(() => {
      fetchCoordinates()
    }, 800)

    return () => clearTimeout(timeout)
  }, [form.address, form.neighborhood, form.city])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setSuccessMessage('')
    setIsSubmitting(true)
    const formData = new FormData()

    Object.entries(form).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value)
      }
    })

    newImages.forEach(({ file }) => {
      formData.append('listing_images[]', file)
    })

    if (primaryImageIndex !== null) formData.append('primary_image_index', primaryImageIndex)

    if (isEdit) {
      formData.append('_method', 'PUT')
    }

    try {
      const response = isEdit
        ? await api.post(`/listings/${id}`, formData)
        : await api.post('/listings', formData)
      setSuccessMessage(response.data.message || `Listing ${isEdit ? 'updated' : 'created'} successfully.`)
      window.setTimeout(() => navigate(isOwner ? '/owner-dashboard' : '/admin'), 900)
    } catch (err) {
      console.error(err.response?.data || err)
      const errors = err.response?.data?.listing?.errors || {}
      const validationMessages = Object.values(errors).flatMap((fieldErrors) => Object.values(fieldErrors)).filter(Boolean)
      setFormError(validationMessages[0] || err.response?.data?.message || 'Unable to save the listing. Please review the form and try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 p-5 text-white sm:p-8">
      <h1 className="text-3xl font-bold text-emerald-400 mb-6">
        {isEdit ? 'Edit Listing' : isOwner ? 'Add Your Listing' : 'Add New Listing'}
      </h1>

      {formError && <div role="alert" className="mb-5 max-w-2xl rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">{formError}</div>}
      {successMessage && <div role="status" className="mb-5 max-w-2xl rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">{successMessage} Taking you back to the dashboard…</div>}

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-4">
        <input name="title" value={form.title} onChange={handleChange} placeholder="Title"
          className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700" required />

        <div>
          <label htmlFor="description" className="mb-1 block text-sm font-medium text-slate-200">Description</label>
          <textarea id="description" name="description" value={form.description || ''} onChange={handleChange} aria-describedby="description-guidance" placeholder="Describe the unit, its location and confirmed features."
            className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700" rows={4} />
          <p id="description-guidance" className="mt-2 text-sm leading-5 text-slate-400">
            Start with the property and location, then add verified features or access details. Keep it specific and factual; do not add unconfirmed amenities or repeat the price.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <input name="price" type="number" value={form.price} onChange={handleChange} placeholder="Price (KES)"
            className="p-3 rounded-lg bg-slate-800 border border-slate-700" required />

          <select name="listing_type" value={form.listing_type} onChange={handleChange}
            className="p-3 rounded-lg bg-slate-800 border border-slate-700">
            <option value="rent">Rent</option>
            <option value="sale">Sale</option>
          </select>
        </div>

        {(isGeocoding || geocodeError) && (
          <p className={`text-sm ${geocodeError ? 'text-amber-300' : 'text-slate-400'}`}>
            {isGeocoding ? 'Finding location coordinates…' : geocodeError}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <select name="property_type" value={form.property_type} onChange={handleChange}
            className="p-3 rounded-lg bg-slate-800 border border-slate-700">
            <option value="apartment">Apartment</option>
            <option value="house">House</option>
            <option value="bedsitter">Bedsitter</option>
            <option value="studio">Studio</option>
          </select>

          <select name="status" value={form.status} onChange={handleChange}
            className="p-3 rounded-lg bg-slate-800 border border-slate-700">
            <option value="available">Available</option>
            <option value="taken">Taken</option>
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <input name="bedrooms" type="number" value={form.bedrooms} onChange={handleChange} placeholder="Bedrooms"
            className="p-3 rounded-lg bg-slate-800 border border-slate-700" />
          <input name="bathrooms" type="number" value={form.bathrooms} onChange={handleChange} placeholder="Bathrooms"
            className="p-3 rounded-lg bg-slate-800 border border-slate-700" />
          <input name="size_sqft" type="number" value={form.size_sqft} onChange={handleChange} placeholder="Size (sqft)"
            className="p-3 rounded-lg bg-slate-800 border border-slate-700" />
        </div>

        <input name="neighborhood" value={form.neighborhood} onChange={handleChange} placeholder="Neighborhood"
          className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700" required />

        <input name="address" value={form.address || ''} onChange={handleChange} placeholder="Address"
          className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700" />

        <div className="grid gap-4 sm:grid-cols-2">
          <input name="latitude" type="number" step="any" value={form.latitude || ''} onChange={handleChange} placeholder="Latitude"
            className="p-3 rounded-lg bg-slate-800 border border-slate-700" />
          <input name="longitude" type="number" step="any" value={form.longitude || ''} onChange={handleChange} placeholder="Longitude"
            className="p-3 rounded-lg bg-slate-800 border border-slate-700" />
        </div>

        <input name="image_url" value={form.image_url || ''} onChange={handleChange} placeholder="Image URL (remote or local)"
          className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700" />

        <label className="block text-sm text-slate-300">
          Upload apartment photos
          <input
            type="file"
            name="listing_images"
            onChange={handleFileChange}
            multiple
            accept="image/*"
            className="mt-2 w-full cursor-pointer rounded-lg bg-slate-800 border border-slate-700 p-3 text-slate-200"
          />
        </label>

        {existingImages.length > 0 && (
          <div className="rounded-2xl border border-slate-700 bg-slate-800 p-4 text-slate-200">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold text-white">Existing listing photos</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {existingImages.map((image) => (
                <div key={image.id} className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-900">
                  <img src={getImageUrl(image.image_path)} alt={`Listing image ${image.id}`} className="h-32 w-full object-cover" />
                  <div className="flex items-center justify-between gap-2 p-3">
                    <span className="text-xs text-slate-400">{image.is_primary ? 'Primary' : 'Photo'}</span>
                    <div className="flex gap-2">
                      {!image.is_primary && <button type="button" onClick={() => handleSetPrimaryImage(image.id)} className="rounded-full border border-emerald-500/60 px-3 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/10">Make primary</button>}
                      <button type="button" onClick={() => handleRemoveImage(image.id)} className="rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-500">Remove</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {newImages.length > 0 && (
          <div className="rounded-2xl border border-slate-700 bg-slate-800 p-4">
            <p className="mb-3 text-sm font-semibold text-white">New photos — choose the primary image</p>
            <div className="grid gap-3 sm:grid-cols-3">
              {newImages.map((image, index) => (
                <button key={image.previewUrl} type="button" onClick={() => setPrimaryImageIndex(index)} className={`overflow-hidden rounded-2xl border text-left ${primaryImageIndex === index ? 'border-emerald-400 ring-2 ring-emerald-400/30' : 'border-slate-700'}`}>
                  <img src={image.previewUrl} alt={`New upload ${index + 1}`} className="h-28 w-full object-cover" />
                  <span className="block px-3 py-2 text-xs font-semibold text-slate-200">{primaryImageIndex === index ? 'Primary photo' : 'Set as primary'}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <button type="submit" disabled={isSubmitting} className="bg-emerald-500 hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60 px-6 py-3 rounded-lg font-medium">
          {isSubmitting ? 'Saving…' : isEdit ? 'Update Listing' : 'Create Listing'}
        </button>
      </form>
    </div>
  )
}

export default ListingForm
