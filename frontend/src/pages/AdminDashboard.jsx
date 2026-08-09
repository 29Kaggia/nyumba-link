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
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-emerald-400">Admin Dashboard</h1>
        <Link to="/admin/add" className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium">
          + Add Listing
        </Link>
      </div>

      <div className="bg-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-white text-left">
          <thead className="bg-slate-700 text-slate-300 text-sm">
            <tr>
              <th className="p-3">Title</th>
              <th className="p-3">Neighborhood</th>
              <th className="p-3">Price</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {listings.map(listing => (
              <tr key={listing.id} className="border-t border-slate-700">
                <td className="p-3">{listing.title}</td>
                <td className="p-3">{listing.neighborhood}</td>
                <td className="p-3">KES {Number(listing.price).toLocaleString()}</td>
                <td className="p-3">
                  <span className={`px-2 py-1 rounded text-xs ${listing.status === 'available' ? 'bg-emerald-600' : 'bg-red-600'}`}>
                    {listing.status}
                  </span>
                </td>
                <td className="p-3 space-x-2">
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
