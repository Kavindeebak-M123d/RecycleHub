import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Check, Clock3, MapPin, PackageCheck, RefreshCw, ShieldAlert, Truck, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';

const actions = {
  requested: { user: [['accept', 'Accept request', 'primary'], ['reject', 'Decline', 'outline']], collector: [['cancel', 'Cancel request', 'outline']] },
  accepted: { user: [['cancel', 'Cancel pickup', 'outline']], collector: [['pickup', 'Mark as picked up', 'primary'], ['cancel', 'Cancel pickup', 'outline']] },
  picked_up: { collector: [['submit', 'Submit for confirmation', 'primary']] },
  pending_confirmation: { user: [['confirm', 'Confirm collection', 'primary'], ['dispute', 'Raise a concern', 'outline']] }
};
export default function Collections() {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try { const { data } = await api.get('/collections'); setItems(data.collections); }
    catch (error) { toast(error.message, 'error'); }
    finally { setLoading(false); }
  }, [toast]);
  useEffect(() => { load(); }, [load]);
  async function doAction(id, action) {
    let body = { action };
    if (action === 'dispute') {
      const reason = window.prompt('What is the concern?');
      if (!reason) return;
      body.reason = reason;
    }
    try { await api.patch(`/collections/${id}`, body); toast(action === 'confirm' ? 'Collection confirmed — reward points added!' : 'Collection updated'); await load(); }
    catch (error) { toast(error.message, 'error'); }
  }
  if (loading) return <div className="screen-loading"><span className="spinner" /> Loading collections…</div>;
  return <div className="content-page"><div className="page-title-row"><div><span className="eyebrow">PICKUPS, IN PROGRESS</span><h1>{user?.role === 'collector' ? 'My collections' : 'Collection requests'}</h1><p>From the first hello to the final handoff, it's all right here.</p></div><Link to="/marketplace" className="button button-outline">Explore materials <ArrowRight size={15} /></Link></div><div className="collection-tabs"><span>{items.length} {items.length === 1 ? 'collection' : 'collections'}</span><button onClick={load}><RefreshCw size={14} /> Refresh</button></div>{items.length ? <div className="collections-list">{items.map((item) => {
    const side = user.role === 'collector' ? 'collector' : 'user';
    const list = actions[item.status]?.[side] || [];
    const person = user.role === 'collector' ? item.provider : item.collector;
    return <article className="collection-card" key={item._id}><div className="collection-card-top"><div className={`collection-status-icon ${item.status}`}><Truck size={18} /></div><div className="collection-summary"><span className="eyebrow">{user.role === 'collector' ? 'PICKUP FOR' : 'REQUEST FROM'} {person?.name}</span><Link to={`/marketplace/${item.listing?._id}`}><h2>{item.listing?.title || 'Listing unavailable'}</h2></Link><p><MapPin size={14} /> {item.listing?.pickupAddress || 'Address unavailable'} <span>·</span> {item.listing?.quantityKg} kg</p></div><span className={`status-tag ${item.status}`}>{item.status.replaceAll('_', ' ')}</span></div><div className="collection-card-footer"><div className="collection-date"><Clock3 size={14} /> Updated {new Date(item.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</div><div className="collection-actions">{item.status === 'completed' && <span className="confirmed-note"><Check size={15} /> Verified · {item.listing?.quantityKg * 10} points each</span>}{item.status === 'disputed' && <span className="disputed-note"><ShieldAlert size={15} /> Under admin review</span>}{list.map(([action, label, style]) => <button key={action} className={`button button-${style} button-small`} onClick={() => doAction(item._id, action)}>{action === 'accept' || action === 'confirm' || action === 'submit' ? <Check size={15} /> : action === 'pickup' ? <PackageCheck size={15} /> : action === 'reject' || action === 'cancel' ? <X size={15} /> : <ShieldAlert size={15} />}{label}</button>)}</div></div></article>;
  })}</div> : <div className="market-empty"><span><Truck size={24} /></span><h3>Nothing to pick up just yet.</h3><p>When someone requests your materials or you request a pickup, you'll find it here.</p><Link to="/marketplace" className="button button-primary">Browse marketplace <ArrowRight size={16} /></Link></div>}</div>;
}
