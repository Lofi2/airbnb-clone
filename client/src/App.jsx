import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import ListingDetail from './pages/ListingDetail'
import Login from './pages/Login'
import Register from './pages/Register'
import MyTrips from './pages/MyTrips'
import MyListings from './pages/MyListings'
import ListingForm from './pages/ListingForm'
import HostBookings from './pages/HostBookings'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/listings/:id" element={<ListingDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/trips" element={<ProtectedRoute><MyTrips /></ProtectedRoute>} />
        <Route path="/host/listings" element={<ProtectedRoute><MyListings /></ProtectedRoute>} />
        <Route path="/host/listings/new" element={<ProtectedRoute><ListingForm /></ProtectedRoute>} />
        <Route path="/host/listings/:id/edit" element={<ProtectedRoute><ListingForm /></ProtectedRoute>} />
        <Route path="/host/bookings" element={<ProtectedRoute><HostBookings /></ProtectedRoute>} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
