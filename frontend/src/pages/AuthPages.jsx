import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Leaf, Recycle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';

function AuthShell({ children, mode }) {
  return <div className="auth-page"><section className="auth-visual"><Link to="/" className="brand brand-on-dark"><span className="brand-mark"><Recycle size={20} /></span><span>recycle<span className="brand-light">hub</span></span></Link><div className="auth-visual-copy"><span className="eyebrow eyebrow-light">THE FUTURE IS A CIRCLE</span><h1>Make a little<br />room for <em>good.</em></h1><p>Join neighbors giving useful things the second chance they deserve.</p></div><div className="auth-quote"><Leaf size={18} /><span>“The greatest threat to our planet is the belief that someone else will save it.”</span></div><span className="auth-visual-footer">A community making circular living simple.</span><div className="auth-visual-orb" /></section><section className="auth-form-side"><Link className="back-home" to="/"><ArrowLeft size={16} /> Back to home</Link><div className="auth-form-wrap">{children}<div className="auth-switch">{mode === 'login' ? <>New to the loop? <Link to="/register">Create an account <ArrowRight size={14} /></Link></> : <>Already a member? <Link to="/login">Sign in <ArrowRight size={14} /></Link></>}</div></div><div className="auth-legal">By continuing, you agree to our <Link to="/about">Terms</Link> and <Link to="/about">Privacy Policy</Link>.</div></section></div>;
}

export function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try { const user = await login(form); navigate(user.role === 'admin' ? '/admin/analytics' : '/dashboard'); }
    catch (error) { toast(error.message, 'error'); }
    finally { setBusy(false); }
  }
  return <AuthShell mode="login"><div className="auth-heading"><span className="eyebrow">WELCOME BACK</span><h2>Good to see you.</h2><p>Sign in to pick up where you left off.</p></div><form onSubmit={submit} className="auth-form"><label>Email address<input type="email" placeholder="you@example.com" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label>Password<span className="password-input"><input type={show ? 'text' : 'password'} placeholder="Enter your password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label><button className="button button-primary auth-submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={17} /></button></form></AuthShell>;
}

export function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try { await register(form); navigate('/dashboard'); }
    catch (error) { toast(error.message, 'error'); }
    finally { setBusy(false); }
  }
  return <AuthShell mode="register"><div className="auth-heading"><span className="eyebrow">COME ON IN</span><h2>Find your place<br />in the loop.</h2><p>A good thing starts with a small step.</p></div><form onSubmit={submit} className="auth-form"><label>Your name<input placeholder="How should we call you?" required minLength="2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label>Email address<input type="email" placeholder="you@example.com" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label>I want to join as<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="user">Someone with materials to recycle</option><option value="collector">A local collection partner</option></select></label><label>Create password<span className="password-input"><input type={show ? 'text' : 'password'} minLength="8" autoComplete="new-password" placeholder="At least 8 characters" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><button type="button" onClick={() => setShow(!show)} aria-label="Toggle password visibility">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label><button className="button button-primary auth-submit" disabled={busy}>{busy ? 'Creating your account…' : 'Create my account'} <ArrowRight size={17} /></button></form></AuthShell>;
}
