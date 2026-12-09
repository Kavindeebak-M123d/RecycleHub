import { ArrowUpRight, MapPin, Scale } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiOrigin } from '../services/api.js';

const images = {
  Plastic: 'photo-1605600659873-d808a13e4d9a',
  Paper: 'photo-1544816155-12df9643f363',
  Metal: 'photo-1532996122724-e3c354a0b15b',
  Glass: 'photo-1602143407151-7111542de6e8',
  'Electronic Waste': 'photo-1498050108023-c5249f4df085',
  Cardboard: 'photo-1607166452427-7e4477079cb9',
  'Textile Waste': 'photo-1558618666-fcd25c85cd64',
  Other: 'photo-1532996122724-e3c354a0b15b'
};
export function imageUrl(category) {
  return `https://images.unsplash.com/${images[category] || images.Other}?auto=format&fit=crop&w=800&q=80`;
}
export function listingImageUrl(listing) {
  return listing.image ? `${apiOrigin}${listing.image}` : imageUrl(listing.category);
}
export default function ListingCard({ listing }) {
  return <article className="listing-card">
    <Link to={`/marketplace/${listing._id}`} className="listing-photo"><img src={listingImageUrl(listing)} alt={listing.title} /><span className="category-pill">{listing.category}</span><span className="photo-arrow"><ArrowUpRight size={17} /></span></Link>
    <div className="listing-card-body"><Link to={`/marketplace/${listing._id}`} className="listing-title">{listing.title}</Link><p className="listing-location"><MapPin size={14} />{listing.pickupAddress}</p><div className="listing-card-bottom"><span className="listing-weight"><Scale size={14} />{listing.quantityKg} kg</span><span className="listing-owner">by {listing.owner?.name || 'Community member'}</span></div></div>
  </article>;
}
