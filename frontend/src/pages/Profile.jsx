import { useEffect, useState } from 'react';
import { ArrowRight, Check, Leaf, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import { useToast } from '../components/Toast.jsx';

export default function Profile() {
  const { user, refresh } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', address: user?.address || '' });
  const [busy, setBusy] = useState(false);
  useEffect(() => setForm({ name: user?.name || '', phone: user?.phone || '', address: user?.address || '' }), [user]);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try { await api.patch('/users/profile', form); await refresh(); toast('Your profile is up to date'); }
    catch (error) { toast(error.message, 'error'); }
    finally { setBusy(false); }
  }
  return <div className="content-page"><div className="page-title-row"><div><span className="eyebrow">YOUR DETAILS, YOUR WAY</span><h1>My profile</h1><p>A little about you helps the community come together.</p></div></div><div className="profile-layout"><aside className="profile-card"><span className="avatar profile-avatar">{user?.name?.slice(0, 1).toUpperCase()}</span><h2>{user?.name}</h2><span className="profile-role"><span />{user?.role === 'user' ? 'Waste provider' : user?.role}</span><div className="profile-joined"><ShieldCheck size={16} /> Community member since {new Date(user?.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</div><div className="profile-impact"><span><Leaf size={16} /> Your impact</span><b>{user?.points?.toLocaleString()} <small>points</small></b><small>{user?.recycledKg} kilograms recycled</small></div></aside><form className="profile-form" onSubmit={submit}><div className="form-section-heading"><span>01</span><div><h2>Personal information</h2><p>Keep your details current for smoother pickups.</p></div></div><div className="form-fields"><label>Full name<input required minLength="2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label>Email address<input type="email" disabled value={user?.email || ''} /><small className="field-hint">Email address cannot be changed here.</small></label><label>Phone or preferred contact<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="How collectors can reach you" /></label><label>Default location<textarea rows="3" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Your neighborhood or pickup area" /></label><button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : 'Save my details'} {busy ? null : <ArrowRight size={16} />}</button></div></form></div></div>;
}
