import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, ChevronRight, CirclePlay, Leaf, Recycle, ShieldCheck, Sparkles, Users, WalletCards } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';

const steps = [
  { number: '01', title: 'List your materials', text: 'Tell your neighborhood what you have, from cardboard to electronics.' },
  { number: '02', title: 'Meet a local collector', text: 'A verified collector requests your items and you choose what works.' },
  { number: '03', title: 'Earn for doing good', text: 'Confirm the pickup and earn points for every verified kilogram.' }
];
export default function Landing() {
  const [impactMetrics, setImpactMetrics] = useState({ members: 0, completedCollections: 0, recycledKg: 0 });
  useEffect(() => {
    api.get('/users/impact').then(({ data }) => {
      if (data.impact && typeof data.impact === 'object' && !Array.isArray(data.impact)) {
        setImpactMetrics((current) => ({
          members: Number(data.impact.members) || current.members,
          completedCollections: Number(data.impact.completedCollections) || current.completedCollections,
          recycledKg: Number(data.impact.recycledKg) || current.recycledKg
        }));
      }
    }).catch((error) => console.error('Unable to load public impact metrics', error));
  }, []);
  return <div className="landing-page">
    <header className="landing-nav"><Link to="/" className="brand"><span className="brand-mark"><Recycle size={20} /></span><span>recycle<span className="brand-light">hub</span></span></Link><nav><a href="#how-it-works">How it works</a><a href="#impact">Our impact</a><Link to="/about">About</Link></nav><div className="landing-actions"><Link to="/login" className="nav-login">Log in</Link><Link to="/register" className="button button-dark button-small">Get started <ArrowRight size={15} /></Link></div></header>
    <main>
      <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot" /> THE CIRCULAR ECONOMY, IN YOUR HANDS</div><h1>Waste less.<br /><em>Live more.</em></h1><p className="hero-text">Good things don't belong in the bin. Give your recyclables a second life and make a real difference, right in your neighborhood.</p><div className="hero-actions"><Link to="/register" className="button button-primary">Start your impact <ArrowRight size={17} /></Link><a className="hero-watch" href="#how-it-works"><span><CirclePlay size={19} /></span> See how it works</a></div><div className="hero-trust"><div className="avatar-stack"><span>M</span><span>A</span><span>J</span><span>+</span></div><span>Join <b>2,400+</b> people making it count</span></div></div>
        <div className="hero-art"><div className="hero-image-wrap"><img src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1250&q=88" alt="Recyclable materials ready for a second life" /><div className="image-wash" /><div className="hero-sticker"><span className="sticker-icon"><Leaf size={18} /></span><div><b>A better kind of cycle</b><small>Good for you. Good for earth.</small></div></div><div className="hero-counter"><span className="counter-icon"><Recycle size={16} /></span><span><b>{(impactMetrics.recycledKg / 1000).toFixed(1)} tons</b><small>verified materials recovered</small></span><span className="counter-trend"><Check size={12} /> Live</span></div><div className="orbit orbit-one" /><div className="orbit orbit-two" /></div><div className="hero-side-note">A LITTLE LESS WASTE <span>·</span> A LOT MORE GOOD</div></div></section>
      <section className="trust-strip"><span>MAKING CIRCULARITY A LITTLE MORE <b>HUMAN</b></span><span><ShieldCheck size={17} /> Built on trust, verified pickups</span><span><Sparkles size={17} /> {impactMetrics.members.toLocaleString()} community members</span></section>
      <section className="how-section" id="how-it-works"><div className="section-heading"><span className="eyebrow">A BETTER WAY FORWARD</span><h2>Make the most of<br />what's <em>left over.</em></h2><p>We make recycling feel less like a chore, and more like what it is: a small action with a big ripple effect.</p></div><div className="steps-grid">{(Array.isArray(steps) ? steps : []).map((item, index) => <article className="step-card" key={item.number}><span className="step-number">{item.number}</span><div className={`step-icon step-icon-${index}`}><span>{[<WalletCards size={22} />, <Users size={22} />, <Sparkles size={22} />][index]}</span></div><h3>{item.title}</h3><p>{item.text}</p><Link to="/register">Get started <ArrowUpRight size={15} /></Link></article>)}</div></section>
      <section className="impact-banner" id="impact"><div className="impact-decoration">✳</div><div><span className="eyebrow eyebrow-light">A MORE RESOURCEFUL WORLD</span><h2>One pickup at a time.<br /><em>That's how it starts.</em></h2><p>Connect with people who believe waste is just a resource in the wrong place.</p></div><Link to="/marketplace" className="button button-white">Explore the marketplace <ArrowRight size={17} /></Link><div className="banner-ring" /></section>
      <section className="landing-bottom"><div><span className="eyebrow">READY WHEN YOU ARE</span><h2>Give good things<br />a <em>second chance.</em></h2></div><div className="landing-bottom-right"><p>Whether you're clearing out or picking up, there's a place for you in the loop.</p><Link to="/register" className="button button-primary">Join ReCycleHub <ChevronRight size={17} /></Link></div></section>
    </main>
    <footer className="landing-footer"><Link to="/" className="brand"><span className="brand-mark"><Recycle size={18} /></span><span>recycle<span className="brand-light">hub</span></span></Link><span>Made for a world worth passing on.</span><span><Link to="/about">About</Link> · <Link to="/contact">Contact</Link></span><span>© {new Date().getFullYear()} ReCycleHub</span></footer>
  </div>;
}
