import { useEffect, useState } from 'react';
import { ArrowDownUp, ArrowRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import ListingCard from '../components/ListingCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';

const categories = ['All materials', 'Plastic', 'Paper', 'Metal', 'Glass', 'Electronic Waste', 'Cardboard', 'Textile Waste', 'Other'];
export default function Marketplace() {
  const { user } = useAuth();
  const toast = useToast();
  const [listings, setListings] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All materials');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get('/listings', { params: { search: search || undefined, category: category === 'All materials' ? undefined : category, sort } })
      .then(({ data }) => { if (active) setListings(data.listings); })
      .catch((error) => toast(error.message, 'error'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, category, sort, toast]);
  return <div className="marketplace-page"><div className="page-intro"><div><span className="eyebrow">THE NEIGHBORHOOD EXCHANGE</span><h1>Find a new home<br />for <em>good materials.</em></h1><p>Useful things deserve another go. See what's ready to move on nearby.</p></div><div className="marketplace-note"><span>✳</span><b>Good things, going places.</b><small>Every listing is a chance to keep something useful in circulation.</small></div></div>
    <div className="market-toolbar"><div className="market-search"><Search size={17} /><input placeholder="Search materials, places, or keywords…" value={search} onChange={(event) => setSearch(event.target.value)} /><kbd>⌘ K</kbd>{search && <button onClick={() => setSearch('')} aria-label="Clear search"><X size={15} /></button>}</div><label className="sort-control"><ArrowDownUp size={15} /><span>Sort by</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Recently added</option><option value="oldest">Oldest first</option><option value="quantity">Most material</option></select></label><button className="filter-button" onClick={() => document.querySelector('.category-tabs')?.scrollIntoView({ behavior: 'smooth' })}><SlidersHorizontal size={16} /> Filter</button></div>
    <div className="category-tabs">{categories.map((item) => <button key={item} className={category === item ? 'selected' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div>
    <div className="market-results-heading"><div><h2>{category === 'All materials' ? 'Materials near you' : category}</h2><p>{listings.length} {listings.length === 1 ? 'good thing' : 'good things'} looking for a new home</p></div>{user?.role === 'user' && <Link to="/listings/new" className="button button-primary"><span>+</span> List your materials</Link>}</div>
    {loading ? <div className="loading-grid">{[1, 2, 3].map((n) => <div key={n} className="skeleton-card" />)}</div> : listings.length ? <div className="listing-grid">{listings.map((item) => <ListingCard key={item._id} listing={item} />)}</div> : <div className="market-empty"><span><Search size={24} /></span><h3>Nothing in this corner just yet.</h3><p>Try a different search or category. Good things have a way of showing up.</p><button className="button button-outline" onClick={() => { setSearch(''); setCategory('All materials'); }}>Clear filters <ArrowRight size={15} /></button></div>}
  </div>;
}
