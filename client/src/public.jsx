import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from './api.js';
import './landing.css';

export const Logo = () => (
  <b className="logo">
    <svg viewBox="0 0 24 22" width="26"><path fill="#6d4ae0" d="M12 22C-8 9 4-6 12 4c8-10 20 5 0 18z" /><path d="M2 11h6l2-4 3 8 2-4h7" fill="none" stroke="#fff" strokeWidth="2" /></svg>
    Sweety
  </b>
);

const Leaf = ({ x, y, r, s = 1 }) => (
  <path transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} d="M0 0C-26-20-24-58 0-82C24-58 26-20 0 0Z" fill="#5b7fe0" />
);

export const Meter = () => (
  <svg className="meter-art" viewBox="0 0 360 360" role="img" aria-label="Glucose meter showing 98 mg/dL">
    <path d="M60 70C130 0 300 10 335 110S320 330 190 335S5 290 20 200S20 110 60 70Z" fill="#e4defc" />
    <path d="M85 310C75 240 55 190 40 150M280 300C300 220 305 140 315 70" stroke="#3f55b5" strokeWidth="4" fill="none" />
    <Leaf x="45" y="165" r="-25" /><Leaf x="62" y="215" r="-65" s=".85" /><Leaf x="75" y="260" r="-50" /><Leaf x="85" y="300" r="-95" s=".8" />
    <Leaf x="314" y="82" r="10" /><Leaf x="305" y="140" r="55" s=".85" /><Leaf x="297" y="200" r="40" /><Leaf x="285" y="262" r="75" />
    <g transform="rotate(8 180 180)">
      <rect x="163" y="290" width="34" height="55" rx="7" fill="#6d5ae0" />
      <rect x="102" y="52" width="156" height="252" rx="62" fill="#27246b" />
      <rect x="112" y="62" width="136" height="232" rx="54" fill="#8e9cf0" />
      <rect x="123" y="82" width="114" height="124" rx="20" fill="#f4f6ff" stroke="#27246b" strokeWidth="5" />
      <text x="180" y="150" textAnchor="middle" fontSize="58" fontWeight="700" fill="#1e1a47">98</text>
      <text x="180" y="182" textAnchor="middle" fontSize="19" fontWeight="600" fill="#1e1a47">mg/dL</text>
      <circle cx="152" cy="241" r="16" fill="#58c4f0" /><circle cx="208" cy="241" r="16" fill="#f4766a" />
      <rect x="164" y="270" width="32" height="8" rx="4" fill="#27246b" />
    </g>
  </svg>
);

export function Landing() {
  return (
    <div className="landing">
      <header><Logo />
        <nav><a href="#home">Home</a><a href="#features">Features</a><a href="#home">About</a></nav>
        <span><Link className="btn ghost" to="/login">Login</Link> <Link className="btn" to="/signup">Get Started</Link></span></header>
      <section className="hero" id="home">
        <div>
          <span className="pill">❤️ Your Health, Our Priority</span>
          <h1>Sweety</h1>
          <h3>Smart Blood Glucose Tracker</h3>
          <h3 className="purple">Track • Analyze • Live Healthy</h3>
          <p>Take control of your diabetes journey with our easy-to-use glucose tracker.</p>
          <Link className="btn" to="/signup">Get Started Free</Link> <a href="#features">Learn More ⊙</a>
        </div>
        <Meter />
      </section>
      <div className="features" id="features">
        {[['M5 5h14v15H5zM5 10h14M9 3v4M15 3v4', 'Track Readings', 'Up to 4 Daily'], ['M4 11l8-7 8 7v9H4zM9 16v-3M12 16v-5M15 16v-2', 'Get Insights', 'with Reports'], ['M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4', 'Secure & Private', 'Your Data']].map(([i, t, s]) =>
          <div className="card" key={t}><span><svg viewBox="0 0 24 24" width="30" fill="none" stroke="#4527a0" strokeWidth="2"><path d={i} /></svg></span><b>{t}</b><br />{s}</div>)}
      </div>
    </div>
  );
}

export function Auth({ signup }) {
  const [error, setError] = useState('');
  const go = useNavigate();
  const soon = () => setError('This option is coming soon. Please use email and password.');
  async function submit(e) {
    e.preventDefault();
    try {
      const body = Object.fromEntries(new FormData(e.target));
      const data = await api(signup ? '/register' : '/login', 'POST', body);
      localStorage.setItem('token', data.token);
      localStorage.setItem('name', data.name);
      localStorage.setItem('email', body.email);
      go('/dashboard');
    } catch (err) { setError(err.message); }
  }
  return (
    <div className="authbg"><div className="auth">
      <aside><Meter /><b>{signup ? 'Better Health Brighter Tomorrow' : 'Your Health is in Safe Hands'}</b></aside>
      <form onSubmit={submit} noValidate>
        <Logo />
        <h2>Welcome{signup ? '' : ' Back'}! 👋</h2>
        <p>{signup ? 'Create your account to get started' : 'Sign in to your account'}</p>
        {signup && <input name="name" placeholder="👤  Full Name" />}
        <input name="email" type="email" placeholder="✉️  Email Address" />
        <input name="password" type="password" placeholder="🔒  Password" />
        {!signup && <button type="button" className="link" onClick={soon}>Forgot Password?</button>}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn">{signup ? 'Create Account' : 'Login'}</button>
        <p>{signup ? <>Already have an account? <Link to="/login">Login</Link></> : <>Don’t have an account? <Link to="/signup">Sign Up</Link></>}</p>
      </form>
    </div></div>
  );
}