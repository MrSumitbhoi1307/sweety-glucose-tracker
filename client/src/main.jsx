import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, NavLink, Outlet, Link } from 'react-router-dom';
import { Auth, Landing, Logo } from './public.jsx';
import { Dashboard, ReadingForm, AllReadings, Reports, Profile } from './pages.jsx';
import './style.css';

const NAV = [['/dashboard', 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', 'Dashboard'], ['/add', 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8v8M8 12h8', 'Add Reading'], ['/readings', 'M8 6h12M8 12h12M8 18h12M3 6h1M3 12h1M3 18h1', 'All Readings'], ['/reports', 'M6 3h9l4 4v14H6zM9 17v-4M12 17v-7M15 17v-2', 'Reports'], ['/profile', 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-8 15-8 16 0', 'Profile']];

const Icon = ({ d }) => <svg className="icon" viewBox="0 0 24 24"><path d={d} /></svg>;

function Layout() {
  if (!localStorage.getItem('token')) return <Navigate to="/login" />;
  const name = localStorage.getItem('name') || '';
  const logout = () => { localStorage.clear(); location.href = '/login'; };
  return (
    <div className="app">
      <nav className="side">
        <Logo />
        {NAV.map(([to, icon, label]) => <NavLink key={to} to={to}><Icon d={icon} />{label}</NavLink>)}
        <button onClick={logout}><Icon d="M10 4H5v16h5M14 8l4 4-4 4M9 12h9" />Logout</button>
      </nav>
      <div className="content">
        <div className="top"><Icon d="M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4" /><Link to="/profile"><b className="avatar">{name[0]}</b> {name.split(' ')[0]} ⌄</Link></div>
        <main><Outlet /></main>
      </div>
    </div>
  );
}

const NotFound = () => (
  <div className="lost">
    <div className="astro">👨‍🚀<b>404</b></div>
    <div><h2>Page Not Found</h2><p>The page you are looking for doesn’t exist or has been moved.</p><Link className="btn" to="/">⌂ Go Back Home</Link></div>
  </div>
);

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Auth key="login" />} />
      <Route path="/signup" element={<Auth key="signup" signup />} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/add" element={<ReadingForm key="add" />} />
        <Route path="/edit/:id" element={<ReadingForm key="edit" />} />
        <Route path="/readings" element={<AllReadings />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  </BrowserRouter>
);
