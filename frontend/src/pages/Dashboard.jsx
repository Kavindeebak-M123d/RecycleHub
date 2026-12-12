import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Clock3, Leaf, Plus, Recycle, Sparkles, Truck, Wallet, Weight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import ListingCard from '../components/ListingCard.jsx';
import { useToast } from '../components/Toast.jsx';

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [adminStats, setAdminStats] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (authLoading || !user) return;
    Promise.all([
      api.get(user?.role === 'admin' ? '/users/admin/overview' : '/users/dashboard'),
      api.get('/listings?limit=3')
    ]).then(([data, items]) => {
      if (user?.role === 'admin') setAdminStats(data.data.stats);
      else { setStats(data.data.stats); setRecent(data.data.recent); }
      setFeatured(items.data.listings);
    }).catch((error) => toast(error.message, 'error')).finally(() => setLoading(false));
  }, [authLoading, user, toast]);
  if (loading) return <div className="screen-loading"><span className="spinner" /> Gathering your impact…</div>;
  if (user?.role === 'admin') return <AdminDashboard stats={adminStats} />;
  const collector = user?.role === 'collector';
  const statCards = [
    { label: 'Impact points', value: stats?.points ?? 0, suffix: 'pts', icon: Wallet, tone: 'mint', note: 'Earned from verified pickups' },
    { label: 'Materials recycled', value: stats?.recycledKg ?? 0, suffix: 'kg', icon: Weight, tone: 'lime', note: 'Kept in the circular economy' },
    { label: collector ? 'Active pickups' : 'Active listings', value: collector ? stats?.activeCollections ?? 0 : stats?.activeListings ?? 0, suffix: '', icon: collector ? Truck : Recycle, tone: 'blue', note: 'Things moving right now' }
  ];
  return <div className="dashboard-page"><div className="welcome-row"><div><span className="eyebrow">YOUR LITTLE CORNER OF THE CIRCULAR ECONOMY</span><h1>Good morning, {user?.name?.split(' ')[0]} <span className="wave">✳</span></h1><p>Every small step has a way of adding up.</p></div><div className="welcome-actions"><Link to="/marketplace" className="button button-outline">Browse materials <ArrowRight size={16} /></Link>{!collector && <Link to="/listings/new" className="button button-primary"><Plus size={16} /> List materials</Link>}</div></div>
    <section className="dashboard-banner"><div className="banner-left"><span className="banner-symbol"><Leaf size={21} /></span><div><span className="banner-eyebrow">YOUR IMPACT IS GROWING</span><h2>You're part of something <em>good.</em></h2><p>Little by little, we're making better use of what we have.</p></div></div><div className="banner-points"><Sparkles size={17} /><span><b>{(stats?.points ?? 0).toLocaleString()}</b><small>impact points</small></span><span className="banner-separator" /><span><b>{stats?.recycledKg ?? 0}<small> kg</small></b><small>given a second life</small></span></div><div className="banner-decoration">✳</div></section>
    <section className="stats-grid">{statCards.map(({ label, value, suffix, icon: Icon, tone, note }) => <article className="stat-card" key={label}><div className={`stat-icon ${tone}`}><Icon size={18} /></div><div className="stat-label">{label}<span className="stat-ellipsis">···</span></div><div className="stat-value">{Number(value).toLocaleString()}<small>{suffix}</small></div><div className="stat-note"><span className="stat-dot" />{note}</div><div className={`stat-watermark ${tone}`}><Icon size={58} /></div></article>)}</section>
    <section className="dashboard-lower"><div className="panel recent-panel"><div className="panel-heading"><div><span className="eyebrow">IN THE LOOP</span><h2>Recent activity</h2></div><Link to="/collections" className="text-link">See all <ArrowRight size={14} /></Link></div>{recent.length ? <div className="activity-list">{recent.map((item) => <div className="activity-row" key={item._id}><span className={`activity-icon ${item.status}`}><Clock3 size={17} /></span><div className="activity-copy"><b>{item.listing?.title || 'Collection'}</b><small>{collector ? `Provider: ${item.provider?.name}` : `Collector: ${item.collector?.name}`}</small></div><span className={`status-tag ${item.status}`}>{item.status.replaceAll('_', ' ')}</span><span className="activity-date">{new Date(item.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span></div>)}</div> : <div className="empty-state"><span><Recycle size={22} /></span><b>Your activity will show up here.</b><p>Start by exploring materials in your neighborhood.</p><Link to="/marketplace" className="text-link">Explore marketplace <ArrowRight size={14} /></Link></div>}</div>
      <aside className="tip-card"><div className="tip-top"><span className="tip-icon"><Sparkles size={18} /></span><span className="tip-label">A LITTLE FOOD FOR THOUGHT</span></div><h3>One person's<br />clutter is another<br />person's <em>resource.</em></h3><p>A clean photo and a clear pickup note help materials find their next home faster.</p><div className="tip-bottom"><span className="tip-leaf"><Leaf size={15} /></span><span>Make good things easy to find.</span></div></aside></section>
    <section className="featured-section"><div className="panel-heading"><div><span className="eyebrow">FROM YOUR COMMUNITY</span><h2>Ready for a new home</h2></div><Link to="/marketplace" className="text-link">See marketplace <ArrowRight size={14} /></Link></div>{featured.length ? <div className="listing-grid listing-grid-small">{featured.map((listing) => <ListingCard key={listing._id} listing={listing} />)}</div> : <div className="empty-inline">No materials listed nearby just yet. Check back soon.</div>}</section>
  </div>;
}

function AdminDashboard({ stats }) {
  const cards = [
    ['Community members', stats?.users, 'Users'],
    ['Collection partners', stats?.collectors, 'Collectors'],
    ['All listings', stats?.listings, 'Waste listings'],
    ['Verified collections', stats?.completed, 'Completed'],
    ['Recovered materials', `${stats?.recycledKg || 0} kg`, 'Across the platform'],
    ['Open reports', stats?.openReports, 'Needs review']
  ];
  return <div className="dashboard-page"><div className="welcome-row"><div><span className="eyebrow">PLATFORM OPERATIONS</span><h1>Admin overview</h1><p>A live view of community activity across ReCycleHub.</p></div><Link to="/admin/users" className="button button-primary">Manage community <ArrowRight size={16} /></Link></div><section className="admin-stats-grid">{cards.map(([label, value, detail]) => <article className="stat-card" key={label}><span className="admin-stat-detail">{detail}</span><div className="admin-stat-value">{value ?? '—'}</div><div className="stat-label">{label}</div></article>)}</section><div className="admin-quick-links"><Link to="/admin/users"><span><Truck size={20} /></span><b>People & roles</b><p>Review and manage community accounts.</p><ArrowUpRight size={17} /></Link><Link to="/admin/listings"><span><Recycle size={20} /></span><b>Marketplace listings</b><p>Monitor materials posted to the platform.</p><ArrowUpRight size={17} /></Link><Link to="/admin/reports"><span><Check size={20} /></span><b>Resolve reports</b><p>Review community disputes and concerns.</p><ArrowUpRight size={17} /></Link></div></div>;
}
