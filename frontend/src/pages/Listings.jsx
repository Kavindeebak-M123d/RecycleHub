import { useEffect, useState } from 'react';
import { ArrowRight, Edit3, Plus, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { listingImageUrl } from '../components/ListingCard.jsx';
import { useToast } from '../components/Toast.jsx';

export function MyListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const navigate = useNavigate();
  async function load() {
    try { const { data } = await api.get('/listings/mine'); setListings(data.listings); }
    catch (error) { toast(error.message, 'error'); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function remove(id) {
    if (!window.confirm('Delete this listing? This cannot be undone.')) return;
    try { await api.delete(`/listings/${id}`); toast('Listing removed'); setListings((all) => all.filter((item) => item._id !== id)); }
    catch (error) { toast(error.message, 'error'); }
  }
  return <div className="content-page"><div className="page-title-row"><div><span className="eyebrow">YOUR MATERIALS</span><h1>My listings</h1><p>Keep an eye on the good things you've put into circulation.</p></div><Link className="button button-primary" to="/listings/new"><Plus size={16} /> Add a listing</Link></div>{loading ? <div className="screen-loading"><span className="spinner" /> Loading listings…</div> : listings.length ? <div className="my-listings">{listings.map((item) => <article className="my-listing" key={item._id}><img src={listingImageUrl(item)} alt="" /><div className="my-listing-main"><span className="category-label">{item.category}</span><Link to={`/marketplace/${item._id}`}><h3>{item.title}</h3></Link><p>{item.quantityKg} kg · {item.pickupAddress}</p></div><span className={`status-tag ${item.status}`}>{item.status.replaceAll('_', ' ')}</span><div className="my-listing-actions">{['available', 'requested'].includes(item.status) && <button title="Edit listing" onClick={() => navigate(`/listings/${item._id}/edit`)}><Edit3 size={16} /></button>}<button title="Delete listing" onClick={() => remove(item._id)}><Trash2 size={16} /></button></div></article>)}</div> : <div className="market-empty"><span><Plus size={22} /></span><h3>Your first listing starts a good thing.</h3><p>Make useful materials visible to people who can give them another life.</p><Link to="/listings/new" className="button button-primary">Create a listing <ArrowRight size={16} /></Link></div>}</div>;
}

const categories = ['Plastic', 'Paper', 'Metal', 'Glass', 'Electronic Waste', 'Cardboard', 'Textile Waste', 'Other'];
const emptyForm = { title: '', description: '', category: 'Plastic', quantityKg: '', pickupAddress: '', contact: '' };
export function ListingForm({ edit = false }) {
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(edit);
  const toast = useToast();
  const navigate = useNavigate();
  const id = window.location.pathname.split('/')[2];
  useEffect(() => {
    if (edit) api.get(`/listings/mine/${id}`).then(({ data }) => {
      setForm({ title: data.listing.title, description: data.listing.description, category: data.listing.category, quantityKg: String(data.listing.quantityKg ?? ''), pickupAddress: data.listing.pickupAddress, contact: data.listing.contact });
    }).catch((error) => toast(error.message, 'error')).finally(() => setLoading(false));
  }, [edit, id, toast]);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => payload.append(key, value));
    if (file) payload.append('image', file);
    try {
      const { data } = edit ? await api.patch(`/listings/${id}`, payload) : await api.post('/listings', payload);
      toast(edit ? 'Listing updated' : 'Your materials are listed');
      navigate(`/marketplace/${data.listing._id}`);
    } catch (error) { toast(error.message, 'error'); }
    finally { setBusy(false); }
  }
  if (loading) return <div className="screen-loading"><span className="spinner" /> Loading listing…</div>;
  return <div className="content-page form-page"><div className="page-title-row"><div><span className="eyebrow">A GOOD THING STARTS HERE</span><h1>{edit ? 'Update your listing' : 'List your materials'}</h1><p>Help your materials find the people who can give them a second life.</p></div></div><form className="listing-form" onSubmit={submit}><div className="form-section"><div className="form-section-heading"><span>01</span><div><h2>The material</h2><p>Give people a clear idea of what you're offering.</p></div></div><div className="form-fields"><label>What are you passing on?<input required minLength="4" maxLength="100" placeholder="e.g. Clean glass jars, sorted cardboard" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label><div className="field-pair"><label>Material category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label>Approximate quantity<input type="number" step="0.1" min="0.1" max="100000" required placeholder="e.g. 5" value={form.quantityKg} onChange={(e) => setForm({ ...form, quantityKg: e.target.value })} /><small className="field-hint">Kilograms (kg)</small></label></div><label>A little more detail<textarea rows="4" minLength="10" maxLength="2000" required placeholder="Condition, how it's sorted, any helpful pickup details…" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label><label className="upload-field">Add a photo <span className="optional">Optional</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)} /><small>JPG, PNG or WebP · 5 MB max {file && `· ${file.name}`}</small></label></div></div><div className="form-section"><div className="form-section-heading"><span>02</span><div><h2>Pickup details</h2><p>Help a collector know how to reach you.</p></div></div><div className="form-fields"><label>Pickup address<input required maxLength="300" placeholder="Street, neighborhood, city" value={form.pickupAddress} onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })} /></label><label>Best contact for pickup<input required maxLength="100" placeholder="Phone number or email" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} /></label></div></div><div className="form-submit-row"><span><span className="privacy-dot" /> Your contact details are shared only with your selected collector.</span><button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : edit ? 'Save changes' : 'Publish listing'} <ArrowRight size={16} /></button></div></form></div>;
}
