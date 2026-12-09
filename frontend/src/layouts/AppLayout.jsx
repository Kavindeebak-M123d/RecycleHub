import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, CircleHelp, LayoutDashboard, Leaf, LogOut, Menu, Plus, Recycle, Search, Settings, ShieldCheck, Sparkles, Trophy, Truck, UserRound, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';

const commonLinks = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/marketplace', label: 'Marketplace', icon: Search },
  { to: '/collections', label: 'Collections', icon: Truck },
  { to: '/rewards', label: 'Rewards', icon: Trophy },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile', label: 'My profile', icon: UserRound }
];
export default function AppLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [mobile, setMobile] = useState(false);
  const links = user?.role === 'admin' ? [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/admin/users', label: 'People', icon: UserRound },
    { to: '/admin/listings', label: 'Listings', icon: Recycle },
    { to: '/admin/reports', label: 'Reports', icon: ShieldCheck },
    { to: '/admin/rewards', label: 'Reward ledger', icon: Trophy },
    { to: '/admin/analytics', label: 'Analytics', icon: Sparkles }
  ] : user?.role === 'collector' ? commonLinks : [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/marketplace', label: 'Marketplace', icon: Search },
    { to: '/listings', label: 'My listings', icon: Recycle },
    { to: '/listings/new', label: 'Add a listing', icon: Plus },
    { to: '/collections', label: 'Collection requests', icon: Truck },
    { to: '/rewards', label: 'Rewards', icon: Trophy },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'My profile', icon: UserRound }
  ];
  async function signOut() {
    try { await logout(); navigate('/'); }
    catch (error) { toast(error.message, 'error'); }
  }
  return <div className="app-shell">
    {mobile && <button className="mobile-backdrop" onClick={() => setMobile(false)} aria-label="Close menu" />}
    <aside className={`sidebar ${mobile ? 'sidebar-open' : ''}`}>
      <NavLink to="/" className="brand"><span className="brand-mark"><Recycle size={20} /></span><span>recycle<span className="brand-light">hub</span></span></NavLink>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">{links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === '/dashboard'} onClick={() => setMobile(false)} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}><Icon size={18} /><span>{label}</span>{label === 'Notifications' && <span className="nav-dot" />}</NavLink>)}</nav>
      {user?.role === 'user' && <NavLink className="sidebar-cta" to="/listings/new"><span className="cta-icon"><Plus size={18} /></span><span><b>Have something to recycle?</b><small>List materials for pickup</small></span><ChevronDown size={15} className="cta-arrow" /></NavLink>}
      <div className="sidebar-bottom">
        <div className="eco-card"><span className="eco-leaf"><Leaf size={17} /></span><p>Small actions.<br /><b>Lasting impact.</b></p><span className="eco-decoration">✳</span></div>
        <button className="profile-menu" onClick={() => navigate('/profile')}><span className="avatar">{user?.name?.slice(0, 1).toUpperCase()}</span><span className="profile-name"><b>{user?.name}</b><small>{user?.role === 'user' ? 'Waste provider' : user?.role}</small></span><Settings size={16} /></button>
        <button className="signout-link" onClick={signOut}><LogOut size={15} /> Sign out</button>
      </div>
    </aside>
    <div className="main-column">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMobile(!mobile)} aria-label="Toggle menu">{mobile ? <X /> : <Menu />}</button><div className="breadcrumbs">Workspace <span>/</span> <b>{links.find((item) => location.pathname.startsWith(item.to))?.label || 'Overview'}</b></div><div className="topbar-right"><NavLink to="/marketplace" className="top-search"><Search size={16} /><span>Find materials</span><kbd>⌘ K</kbd></NavLink><NavLink to="/notifications" className="top-icon" aria-label="Notifications"><Bell size={19} /><i /></NavLink><button className="top-avatar" onClick={() => navigate('/profile')}>{user?.name?.slice(0, 1).toUpperCase()}</button></div></header>
      <main className="main-content"><Outlet /></main>
      <footer className="footer"><span>© {new Date().getFullYear()} ReCycleHub</span><span>Building a circular future, together <Leaf size={13} /></span><NavLink to="/about">About the platform</NavLink></footer>
    </div>
  </div>;
}
