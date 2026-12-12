import { ArrowRight, Leaf, Mail, MapPin, Recycle, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useToast } from '../components/Toast.jsx';

export function About() {
  return <div className="info-page"><div className="info-hero"><span className="eyebrow eyebrow-light">A SMALLER FOOTPRINT, TOGETHER</span><h1>Good things don't<br />belong in the <em>bin.</em></h1><p>We believe a more resourceful world starts close to home — with neighbors, useful materials, and a better way to pass things on.</p><Link to="/register" className="button button-white">Find your place in the loop <ArrowRight size={16} /></Link></div><div className="info-story"><div><span className="eyebrow">WHY RECYCLEHUB</span><h2>Waste is just a<br />resource in the<br /><em>wrong place.</em></h2></div><div><p>ReCycleHub connects people who have recyclable materials with local collectors who can give those materials another life. Less friction, more trust, and a community that gets a little better at using what it already has.</p><p>And because small actions deserve to count, every verified pickup earns rewards for both the person sharing and the person collecting.</p><div className="story-values"><span><Recycle size={17} /> Keep resources moving</span><span><Leaf size={17} /> Start right in your neighborhood</span></div></div></div></div>;
}
export function Contact() {
  const toast = useToast();
  const contactEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  function submit(event) {
    event.preventDefault();
    if (!contactEmail) {
      toast('The contact email is not configured yet.', 'error');
      return;
    }
    const subject = encodeURIComponent(`ReCycleHub note from ${form.name}`);
    const body = encodeURIComponent(`${form.message}\n\nFrom: ${form.name} (${form.email})`);
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
    toast('Your email app is opening with your message.');
  }
  return <div className="content-page contact-page"><div className="contact-intro"><span className="eyebrow">WE'RE ALL EARS</span><h1>Let's talk<br /><em>good things.</em></h1><p>Questions, ideas, or just a hello — we'd love to hear what's on your mind.</p><div className="contact-fact"><span><Mail size={18} /></span><div><b>Write us a note</b><small>{contactEmail || 'Contact email not configured'}</small></div></div><div className="contact-fact"><span><MapPin size={18} /></span><div><b>Close to home</b><small>Made for local communities everywhere.</small></div></div></div><form className="contact-form" onSubmit={submit}><h2>Send a little note</h2><p>We'll take it from here.</p><label>Your name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" /></label><label>Email address<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label><label>What's on your mind?<textarea required rows="5" minLength="5" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us a little more…" /></label><button className="button button-primary">Write to the team <Send size={15} /></button></form></div>;
}
