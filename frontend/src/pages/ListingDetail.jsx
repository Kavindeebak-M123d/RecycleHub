import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, Leaf, MapPin, Recycle, Scale, ShieldCheck, Sparkles } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api.js';
import { listingImageUrl } from '../components/ListingCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.get(`/listings/${id}`).then(({ data }) => setListing(data.listing)).catch((error) => toast(error.message, 'error')); }, [id, toast]);
  async function requestPickup() {
    setBusy(true);
    try { await api.post(`/collections/request/${id}`); toast('Pickup request sent. The provider will be notified.'); navigate('/collections'); }
    catch (error) { toast(error.message, 'error'); }
    finally { setBusy(false); }
  }
  if (!listing) return <div className="screen-loading"><span className="spinner" /> Loading material…</div>;
  return <div className="content-page detail-page"><Link to="/marketplace" className="back-link"><ArrowLeft size={16} /> Back to marketplace</Link><div className="detail-grid"><div className="detail-main"><div className="detail-image"><img src={listingImageUrl(listing)} alt={listing.title} /><span className="category-pill">{listing.category}</span></div><div className="detail-heading"><div><span className={`status-tag ${listing.status}`}>{listing.status.replaceAll('_', ' ')}</span><h1>{listing.title}</h1><p>Listed {new Date(listing.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</p></div><span className="detail-quantity"><Scale size={19} /><b>{listing.quantityKg}</b> kg</span></div><div className="detail-section"><h2>About these materials</h2><p>{listing.description}</p></div><div className="detail-info-row"><span><MapPin size={17} /><b>Pickup location</b><small>{listing.pickupAddress}</small></span><span><Clock3 size={17} /><b>Availability</b><small>Coordinate a convenient pickup</small></span></div></div><aside className="detail-aside"><div className="detail-owner"><span className="avatar avatar-large">{listing.owner?.name?.slice(0, 1).toUpperCase()}</span><div><span className="eyebrow">SHARED BY</span><b>{listing.owner?.name}</b><small>Community member</small></div><ShieldCheck size={19} /></div>{user?.role === 'collector' ? <button className="button button-primary detail-action" disabled={busy || listing.status !== 'available'} onClick={requestPickup}>{busy ? 'Sending request…' : listing.status === 'available' ? 'Request a pickup' : 'Not available'} <ArrowRight size={16} /></button> : !user ? <Link to="/login" className="button button-primary detail-action">Sign in to request <ArrowRight size={16} /></Link> : listing.owner?._id === user._id ? <Link to="/listings" className="button button-outline detail-action">Manage your listings <ArrowRight size={16} /></Link> : null}<div className="points-note"><Sparkles size={17} /><span><b>Good things earn points.</b><small>Verified collections earn 10 points per kilogram for both the provider and collector.</small></span></div><div className="safe-note"><CheckCircle2 size={16} /><span>Pickup is only confirmed when both sides agree.</span></div><div className="detail-aside-decoration"><Leaf size={58} /></div></aside></div></div>;
}
