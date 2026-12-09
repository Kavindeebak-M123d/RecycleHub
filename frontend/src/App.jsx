import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ToastProvider } from './components/Toast.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import Landing from './pages/Landing.jsx';
import { Login, Register } from './pages/AuthPages.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Marketplace from './pages/Marketplace.jsx';
import { ListingForm, MyListings } from './pages/Listings.jsx';
import ListingDetail from './pages/ListingDetail.jsx';
import Collections from './pages/Collections.jsx';
import Rewards from './pages/Rewards.jsx';
import Profile from './pages/Profile.jsx';
import Notifications from './pages/Notifications.jsx';
import { About, Contact } from './pages/InfoPages.jsx';
import { AdminAnalytics, AdminListings, AdminReports, AdminRewards, AdminUsers } from './pages/AdminPages.jsx';

function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="screen-loading"><span className="spinner" /> Loading ReCycleHub…</div>;
  return user ? <Navigate to={user.role === 'admin' ? '/admin/analytics' : '/dashboard'} replace /> : children;
}
function AppRoutes() {
  return <Routes>
    <Route path="/" element={<Landing />} /><Route path="/login" element={<GuestOnly><Login /></GuestOnly>} /><Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
    <Route path="/about" element={<About />} /><Route path="/contact" element={<Contact />} />
    <Route element={<ProtectedRoute />}><Route element={<AppLayout />}>
      <Route path="/dashboard" element={<Dashboard />} /><Route path="/marketplace" element={<Marketplace />} /><Route path="/marketplace/:id" element={<ListingDetail />} />
      <Route path="/collections" element={<Collections />} /><Route path="/rewards" element={<Rewards />} /><Route path="/profile" element={<Profile />} /><Route path="/notifications" element={<Notifications />} />
      <Route element={<ProtectedRoute roles={['user']} />}><Route path="/listings" element={<MyListings />} /><Route path="/listings/new" element={<ListingForm />} /><Route path="/listings/:id/edit" element={<ListingForm edit />} /></Route>
      <Route element={<ProtectedRoute roles={['admin']} />}><Route path="/admin/users" element={<AdminUsers />} /><Route path="/admin/listings" element={<AdminListings />} /><Route path="/admin/reports" element={<AdminReports />} /><Route path="/admin/rewards" element={<AdminRewards />} /><Route path="/admin/analytics" element={<AdminAnalytics />} /></Route>
    </Route></Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
export default function App() {
  return <BrowserRouter><AuthProvider><ToastProvider><AppRoutes /></ToastProvider></AuthProvider></BrowserRouter>;
}
