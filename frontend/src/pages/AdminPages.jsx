import { useEffect, useState } from 'react';
import { ArrowRight, Check, ShieldAlert, Sparkles, UserRound, Users } from 'lucide-react';
import api from '../services/api.js';
import { useToast } from '../components/Toast.jsx';

export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const toast = useToast();
  useEffect(() => { api.get('/users/admin/users').then(({ data }) => setUsers(data.users)).catch((error) => toast(error.message, 'error')); }, [toast]);
  async function toggle(id) {
    try { const { data } = await api.patch(`/users/admin/users/${id}/toggle`); setUsers((all) => all.map((user) => user._id === id ? data.user : user)); toast('Account status updated'); }
    catch (error) { toast(error.message, 'error'); }
  }
  return <div className="content-page"><div className="page-title-row"><div><span className="eyebrow">COMMUNITY CARE</span><h1>People & roles</h1><p>Review community accounts and access.</p></div></div><div className="admin-table"><div className="admin-table-head"><span>MEMBER</span><span>ROLE</span><span>JOINED</span><span>STATUS</span><span>ACTION</span></div>{users.map((user) => <div className="admin-table-row" key={user._id}><span className="admin-member"><span className="avatar">{user.name[0]}</span><span><b>{user.name}</b><small>{user.email}</small></span></span><span className="role-tag">{user.role}</span><span>{new Date(user.createdAt).toLocaleDateString()}</span><span className={`status-tag ${user.isActive ? 'available' : 'cancelled'}`}>{user.isActive ? 'active' : 'suspended'}</span><button className="table-action" onClick={() => toggle(user._id)}>{user.isActive ? 'Suspend' : 'Restore'} <ArrowRight size={14} /></button></div>)}</div></div>;
}

export function AdminListings() {
  const [listings, setListings] = useState([]);
  const toast = useToast();
  useEffect(() => { api.get('/listings/admin/all').then(({ data }) => setListings(data.listings)).catch((error) => toast(error.message, 'error')); }, [toast]);
  async function remove(id) {
    if (!window.confirm('Remove this listing from the marketplace?')) return;
    try { await api.delete(`/listings/${id}`); setListings((all) => all.filter((item) => item._id !== id)); toast('Listing removed'); }
    catch (error) { toast(error.message, 'error'); }
  }
  return <div className="content-page"><div className="page-title-row"><div><span className="eyebrow">MARKETPLACE OVERSIGHT</span><h1>All listings</h1><p>Monitor materials shared by the community.</p></div></div><div className="admin-table"><div className="admin-table-head"><span>LISTING</span><span>OWNER</span><span>QUANTITY</span><span>STATUS</span><span>ACTION</span></div>{listings.map((item) => <div className="admin-table-row" key={item._id}><span className="admin-member"><span><b>{item.title}</b><small>{item.category}</small></span></span><span>{item.owner?.name}</span><span>{item.quantityKg} kg</span><span className={`status-tag ${item.status}`}>{item.status.replaceAll('_', ' ')}</span><button className="table-action danger" onClick={() => remove(item._id)}>Remove <ArrowRight size={14} /></button></div>)}</div></div>;
}

export function AdminReports() {
  const [reports, setReports] = useState([]);
  const toast = useToast();
  useEffect(() => { api.get('/reports').then(({ data }) => setReports(data.reports)).catch((error) => toast(error.message, 'error')); }, [toast]);
  async function update(id, status) {
    try { const { data } = await api.patch(`/reports/${id}`, { status }); setReports((all) => all.map((item) => item._id === id ? data.report : item)); toast(`Report marked ${status}`); }
    catch (error) { toast(error.message, 'error'); }
  }
  return <div className="content-page"><div className="page-title-row"><div><span className="eyebrow">COMMUNITY TRUST</span><h1>Reports & disputes</h1><p>Review concerns and help bring collections to a fair resolution.</p></div></div>{reports.length ? <div className="report-list">{reports.map((report) => <article className="report-card" key={report._id}><span className="report-icon"><ShieldAlert size={19} /></span><div className="report-copy"><div><b>{report.reporter?.name || 'Community member'}</b><span className={`status-tag ${report.status}`}>{report.status}</span></div><p>{report.reason}</p><small>Reported {new Date(report.createdAt).toLocaleDateString()} {report.collection ? `· Collection ${report.collection._id}` : ''}</small></div><div className="report-actions">{report.status === 'open' && <button className="button button-outline button-small" onClick={() => update(report._id, 'reviewing')}>Review</button>}{report.status !== 'resolved' && <button className="button button-primary button-small" onClick={() => update(report._id, 'resolved')}><Check size={14} /> Resolve</button>}</div></article>)}</div> : <div className="market-empty"><span><Users size={23} /></span><h3>It's quiet on the reports front.</h3><p>New community concerns will be here for the team to review.</p></div>}</div>;
}

export function AdminRewards() {
  const [transactions, setTransactions] = useState([]);
  const [total, setTotal] = useState(0);
  const toast = useToast();
  useEffect(() => {
    api.get('/rewards/admin').then(({ data }) => {
      setTransactions(data.transactions);
      setTotal(data.total);
    }).catch((error) => toast(error.message, 'error'));
  }, [toast]);
  return <div className="content-page"><div className="page-title-row"><div><span className="eyebrow">VERIFIED IMPACT</span><h1>Reward ledger</h1><p>{total.toLocaleString()} reward transactions across confirmed collections.</p></div></div>{transactions.length ? <div className="admin-table"><div className="admin-table-head"><span>MEMBER</span><span>COLLECTION</span><span>MATERIAL</span><span>WEIGHT</span><span>POINTS</span></div>{transactions.map((transaction) => <div className="admin-table-row" key={transaction._id}><span className="admin-member"><span><b>{transaction.user?.name || 'Member'}</b><small>{transaction.user?.email}</small></span></span><span>{transaction.collection?._id?.slice(-7) || '—'}</span><span>{transaction.collection?.listing?.title || transaction.description}</span><span>{transaction.recycledKg} kg</span><b className="earned-points">+{transaction.points} pts</b></div>)}</div> : <div className="market-empty"><span><Sparkles size={22} /></span><h3>No points awarded yet.</h3><p>Verified collection rewards will appear here for platform review.</p></div>}</div>;
}

export function AdminAnalytics() {
  const [stats, setStats] = useState(null);
  const toast = useToast();
  useEffect(() => { api.get('/users/admin/overview').then(({ data }) => setStats(data.stats)).catch((error) => toast(error.message, 'error')); }, [toast]);
  return <div className="dashboard-page"><div className="welcome-row"><div><span className="eyebrow">MEASURING WHAT MATTERS</span><h1>Platform analytics</h1><p>Real-time overview of ReCycleHub's community impact.</p></div></div>{!stats ? <div className="screen-loading"><span className="spinner" /> Loading platform data…</div> : <><div className="admin-stats-grid">{Object.entries({ 'Community members': stats.users, 'Collection partners': stats.collectors, 'Active & past listings': stats.listings, 'All collections': stats.collections, 'Completed handoffs': stats.completed, 'Pending reports': stats.openReports, 'Recovered material (kg)': stats.recycledKg, 'Rewards issued (pts)': stats.pointsIssued }).map(([label, value]) => <article className="stat-card" key={label}><span className="admin-stat-detail">LIVE PLATFORM DATA</span><div className="admin-stat-value">{Number(value).toLocaleString()}</div><div className="stat-label">{label}</div></article>)}</div><div className="analytics-note"><span><Check size={17} /></span><p>Recycled kilograms and points are calculated from confirmed handoffs — not estimates.</p></div></>}</div>;
}
