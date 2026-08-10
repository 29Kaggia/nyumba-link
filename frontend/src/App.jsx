import { BrowserRouter, Routes, Route, NavLink, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import Listings from './pages/Listings'
import AdminDashboard from './pages/AdminDashboard'
import ListingForm from './pages/ListingForm'
import Login from './pages/Login'
import Favorites from './pages/Favorites'
import ListingDetails from './pages/ListingDetails'
import Signup from './pages/Signup'
import OwnerDashboard from './pages/OwnerDashboard'
import AdminOwnerForm from './pages/AdminOwnerForm'
import OwnerProfile from './pages/OwnerProfile'
import ViewingRequests from './pages/ViewingRequests'
import { IconHome, IconStar, IconLogout } from './components/Icons'
import Home from './pages/Home'

function ProtectedRoute({ children }) {
  return localStorage.getItem('token') ? children : <Navigate to="/login" replace />
}

function AdminRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  return user?.role === 'admin' ? children : <Navigate to="/" replace />
}

function OwnerRoute({ children }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  return user?.role === 'owner' ? children : <Navigate to="/" replace />
}

function RedirectListing() {
  const { id } = useParams()
  return <Navigate to={`/listings/${id}`} replace />
}

function Navigation() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  const linkClass = ({ isActive }) => `flex items-center gap-3 rounded-full px-4 py-3 text-sm font-medium transition ${
    isActive ? 'bg-emerald-500 text-white shadow-md shadow-emerald-900/30' : 'text-slate-300 hover:bg-slate-700/60 hover:text-white'
  }`

  if (pathname === '/' && !user) {
    return (
      <nav className="sticky top-4 z-20 mx-3 mt-3 flex items-center justify-between rounded-full bg-slate-800/90 px-3 py-3 shadow-lg shadow-black/20 backdrop-blur sm:mx-4 sm:px-6 md:mx-8">
        <NavLink to="/" className="flex shrink-0 items-center gap-2 text-base font-bold text-white sm:text-lg">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white">
            <IconHome className="h-4 w-4" />
          </span>
          Nyumba Link <span className="hidden text-slate-400 sm:inline">Nairobi</span>
        </NavLink>
        <div className="flex shrink-0 gap-2">
          <NavLink to="/login" className="rounded-full border border-slate-600 px-3 py-2 text-sm font-medium text-slate-200 hover:border-emerald-400 hover:text-emerald-300 sm:px-5">Login</NavLink>
          <NavLink to="/signup" className="rounded-full bg-emerald-500 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-600 sm:px-5">Sign up</NavLink>
        </div>
      </nav>
    )
  }

  return (
    <>
      <nav className="sticky top-0 z-20 flex flex-wrap items-center gap-2 border-b border-slate-700 bg-slate-800/95 px-4 py-3 shadow-lg shadow-black/20 backdrop-blur md:hidden">
        <NavLink to="/" aria-label="Home" className="mr-auto flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-white">
          <IconHome className="h-4 w-4" />
        </NavLink>
        {user?.role !== 'owner' && <NavLink to="/listings" className={linkClass}>Listings</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin/owners" className={linkClass}>Owners</NavLink>}
        {user?.role === 'owner' && <NavLink to="/owner-dashboard" className={linkClass}>My listings</NavLink>}
        {user?.role === 'owner' && <NavLink to="/owner-profile" className={linkClass}>Profile</NavLink>}
        {user?.role === 'tenant' && <NavLink to="/favorites" className={linkClass}>Favorites</NavLink>}
        {user?.role === 'tenant' && <NavLink to="/viewing-requests" className={linkClass}>Viewings</NavLink>}
        {user ? (
          <button onClick={logout} className="rounded-full border border-slate-600 px-3 py-2 text-sm font-medium text-slate-200 hover:border-red-400 hover:text-red-300">Logout</button>
        ) : (
          <NavLink to="/login" className={linkClass}>Login</NavLink>
        )}
      </nav>

      <aside className="fixed inset-y-4 left-4 z-10 hidden w-60 flex-col rounded-2xl border border-slate-700/60 bg-slate-800/90 p-5 shadow-xl shadow-black/20 backdrop-blur md:flex">
        <NavLink to="/" className="mb-10 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-white">
          <IconHome className="h-4 w-4" />
        </span>
        <span>
          <span className="block text-lg font-bold leading-tight text-white">Nyumba Link</span>
          <span className="block text-xs font-normal text-slate-400">Nairobi properties</span>
        </span>
      </NavLink>

      <nav className="flex flex-col gap-1.5">
        {user?.role !== 'owner' && <NavLink to="/listings" end className={linkClass}><IconHome className="h-4 w-4" /> Listings</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin" className={linkClass}><IconStar className="h-4 w-4" /> Admin Dashboard</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin/owners" className={linkClass}><IconStar className="h-4 w-4" /> Owners</NavLink>}
        {user?.role === 'owner' && <NavLink to="/owner-dashboard" className={linkClass}><IconStar className="h-4 w-4" /> My Listings</NavLink>}
        {user?.role === 'owner' && <NavLink to="/owner-profile" className={linkClass}><IconStar className="h-4 w-4" /> Profile</NavLink>}
        {user?.role === 'tenant' && <NavLink to="/favorites" className={linkClass}><IconStar className="h-4 w-4" /> My Favorites</NavLink>}
        {user?.role === 'tenant' && <NavLink to="/viewing-requests" className={linkClass}><IconStar className="h-4 w-4" /> My Viewings</NavLink>}
      </nav>

      <div className="mt-auto border-t border-slate-700 pt-4">
        {user ? (
          <>
            <p className="mb-3 truncate px-1 text-sm text-slate-400">{user.name}</p>
            <button onClick={logout} className="flex w-full items-center gap-2 rounded-full border border-slate-600 px-4 py-2.5 text-left text-sm font-medium text-slate-200 hover:border-red-400 hover:text-red-300">
              <IconLogout className="h-4 w-4" /> Logout
            </button>
          </>
        ) : (
          <div className="flex flex-col gap-1.5">
            <NavLink to="/login" className={linkClass}>Login</NavLink>
            <NavLink to="/signup" className={linkClass}>Sign up</NavLink>
          </div>
        )}
      </div>
      </aside>
    </>
  )
}

function AppContent() {
  const { pathname } = useLocation()
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  return (
    <>
      <Navigation />

      <div className={pathname === '/' && !user ? 'min-h-screen min-w-0' : 'min-h-screen min-w-0 md:ml-4 md:pl-64 md:pr-4'}>
        <Routes>
          <Route path="/listings" element={<Listings />} />
          <Route path="/" element={<Home />} />
          <Route path="/listings/:id" element={<ListingDetails />} />
          <Route path="/listing/:id" element={<RedirectListing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/favorites" element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
          <Route path="/viewing-requests" element={<ProtectedRoute><ViewingRequests /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute><AdminRoute><AdminDashboard /></AdminRoute></ProtectedRoute>} />
          <Route path="/admin/add" element={<ProtectedRoute><AdminRoute><ListingForm /></AdminRoute></ProtectedRoute>} />
          <Route path="/admin/edit/:id" element={<ProtectedRoute><AdminRoute><ListingForm /></AdminRoute></ProtectedRoute>} />
          <Route path="/admin/owners" element={<ProtectedRoute><AdminRoute><AdminOwnerForm /></AdminRoute></ProtectedRoute>} />
          <Route path="/owner-dashboard" element={<ProtectedRoute><OwnerRoute><OwnerDashboard /></OwnerRoute></ProtectedRoute>} />
          <Route path="/owner-dashboard/add" element={<ProtectedRoute><OwnerRoute><ListingForm /></OwnerRoute></ProtectedRoute>} />
          <Route path="/owner-dashboard/edit/:id" element={<ProtectedRoute><OwnerRoute><ListingForm /></OwnerRoute></ProtectedRoute>} />
          <Route path="/owner-profile" element={<ProtectedRoute><OwnerRoute><OwnerProfile /></OwnerRoute></ProtectedRoute>} />
        </Routes>
      </div>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App
