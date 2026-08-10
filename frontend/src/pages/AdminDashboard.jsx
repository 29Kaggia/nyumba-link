import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

function AdminDashboard() {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchListings = () => {
    api.get('/listings')
      .then(res => {
        setListings(res.data.listings)
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchListings()
  }, [])

  const handleDelete = (id) => {
    if (!window.confirm('Delete this listing?')) return
    api.delete(`/listings/${id}`)
      .then(() => fetchListings())
      .catch(err => console.error(err))
  }

  if (loading) return <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">Loading...</div>

  return (
    <div className="min-h-screen bg-slate-900 p-5 sm:p-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold text-emerald-400">Admin Dashboard</h1>
        <Link to="/admin/add" className="w-fit bg-emerald-500 px-4 py-2 font-medium text-white hover:bg-emerald-600 rounded-lg">
          + Add Listing
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl bg-slate-800">
        <table className="w-full table-fixed text-left text-white">
          <thead className="bg-slate-700 text-slate-300 text-sm">
            <tr>
              <th className="p-3">Title</th>
              <th className="hidden p-3 sm:table-cell">Neighborhood</th>
              <th className="p-3">Price</th>
              <th className="hidden p-3 md:table-cell">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {listings.map(listing => (
              <tr key={listing.id} className="border-t border-slate-700">
                <td className="break-words p-3">{listing.title}</td>
                <td className="hidden break-words p-3 sm:table-cell">{listing.neighborhood}</td>
                <td className="break-words p-3">KES {Number(listing.price).toLocaleString()}</td>
                <td className="hidden p-3 md:table-cell">
                  <span className={`px-2 py-1 rounded text-xs ${listing.status === 'available' ? 'bg-emerald-600' : 'bg-red-600'}`}>
                    {listing.status}
                  </span>
                </td>
                <td className="p-3 text-sm whitespace-nowrap space-x-2">
                  <Link to={`/admin/edit/${listing.id}`} className="text-blue-400 hover:underline">Edit</Link>
                  <button onClick={() => handleDelete(listing.id)} className="text-red-400 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminDashboard
