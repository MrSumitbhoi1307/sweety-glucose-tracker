import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, today, SLOTS } from './api.js';
import { Meter } from './public.jsx';

function useData(path) {
  const [state, setState] = useState({});
  const load = () => api(path).then((data) => setState({ data })).catch((e) => setState({ error: e.message }));
  useEffect(() => { setState({}); load(); }, [path]);
  return { ...state, load };
}
const Wait = ({ error }) => <p className={error ? 'error' : ''}>{error || 'Loading…'}</p>;
const nice = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const Stats = ({ items }) => (
  <div className="stats">
    {items.map(([label, value, unit]) => <div className="card" key={label}>{label}<strong>{value ?? '–'}</strong><small>{unit}</small></div>)}
  </div>
);

function Chart({ readings, title, bars }) {
  const list = [...readings].reverse();
  const max = Math.max(200, ...list.map((r) => r.value));
  const x = (i) => 40 + (i + 0.5) * (550 / list.length);
  const y = (v) => 170 - (v / max) * 160;
  return (
    <div className="card chart"><b>{title}</b>
      <svg viewBox="0 0 600 190" role="img" aria-label={title}>
        {[0, 0.25, 0.5, 0.75, 1].map((p) => <g key={p}><line x1="35" x2="595" y1={y(max * p)} y2={y(max * p)} stroke="#e6e1fb" /><text x="2" y={y(max * p) + 4}>{Math.round(max * p)}</text></g>)}
        {bars && list.map((r, i) => <rect key={r.id} x={x(i) - 275 / list.length} y={y(r.value)} width={450 / list.length} height={170 - y(r.value)} fill="#b9a8f5" />)}
        <polyline points={list.map((r, i) => `${x(i)},${y(r.value)}`).join(' ')} fill="none" stroke="#6d4ae0" strokeWidth="2" />
        {list.map((r, i) => <circle key={r.id} cx={x(i)} cy={y(r.value)} r={list.length > 40 ? 1.5 : 3} fill="#6d4ae0"><title>{`${nice(r.date)}: ${r.value}`}</title></circle>)}
        {list.length > 0 && <><text x="40" y="187">{nice(list[0].date)}</text><text x="520" y="187">{nice(list.at(-1).date)}</text></>}
      </svg>
    </div>
  );
}

export function Dashboard() {
  const day = useData('/reports/daily');
  const all = useData('/readings');
  if (!day.data || !all.data) return <Wait error={day.error || all.error} />;
  const d = day.data;
  const hour = new Date().getHours();
  const since = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);
  const pct = Math.min(d.count, 4) * 25;
  return (
    <>
      <h2>Good {hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}, {localStorage.getItem('name')?.split(' ')[0]}! 👋</h2>
      <p>Here’s your health overview.</p>
      <Stats items={[['📅 Today’s Readings', `${d.count} / 4`, 'Daily Progress'], ['💧 Average Glucose', d.average, 'mg/dL'], ['📈 Highest Reading', d.highest, 'mg/dL'], ['📉 Lowest Reading', d.lowest, 'mg/dL']]} />
      <div className="split">
        <Chart title="Glucose Trend (Last 30 Days)" readings={all.data.filter((r) => r.date >= since)} />
        <div className="card goal"><div className="ring" style={{ '--p': `${pct}%` }}><b>{pct}%</b></div>Daily Goal</div>
      </div>
      <div className="card"><b>Today’s Reading Schedule</b>
        {SLOTS.map((slot) => {
          const f = d.readings.find((r) => r.slot === slot);
          return <p className="row" key={slot}><span>{f ? '✅' : '⚪'} {slot}</span>{f ? <b>{f.value} mg/dL</b> : <b className="pending">Pending</b>}</p>;
        })}
      </div>
    </>
  );
}

export function ReadingForm() {
  const { id } = useParams();
  const go = useNavigate();
  const [form, setForm] = useState({ date: today(), slot: '', value: '' });
  const [error, setError] = useState('');
  useEffect(() => {
    if (id) api('/readings').then((all) => setForm(all.find((r) => r.id === Number(id)))).catch((e) => setError(e.message));
  }, [id]);
  const field = (name) => ({ value: form?.[name] ?? '', onChange: (e) => setForm({ ...form, [name]: e.target.value }) });
  async function submit(e) {
    e.preventDefault();
    try {
      await api(id ? `/readings/${id}` : '/readings', id ? 'PUT' : 'POST', form);
      go('/readings');
    } catch (err) { setError(err.message); }
  }
  return (
    <>
      <h3>{id ? 'Edit' : 'Add New'} Blood Glucose Reading</h3>
      <div className="two top-align">
        <form onSubmit={submit} noValidate>
          <label>Date<input type="date" max={today()} {...field('date')} /></label>
          <label>Time Slot<select {...field('slot')}><option value="">Select Time Slot</option>{SLOTS.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label>Glucose Value (mg/dL)<input type="number" placeholder="Enter value (40–600)" {...field('value')} /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn">{id ? 'Save Changes' : 'Add Reading'}</button>
          <Link to="/dashboard">← Back to Dashboard</Link>
        </form>
        <div>
          <div className="rules"><b>Validation Rules</b>{['Value: 40–600 mg/dl', 'One reading per slot per day', 'Max 4 readings/day', 'No future date'].map((t) => <p key={t}>✅ {t}</p>)}</div>
          <Meter />
        </div>
      </div>
    </>
  );
}

export function AllReadings() {
  const { data, error, load } = useData('/readings');
  const [search, setSearch] = useState('');
  const [slot, setSlot] = useState('');
  const [page, setPage] = useState(1);
  if (!data) return <Wait error={error} />;
  const list = data.filter((r) => (!slot || r.slot === slot) && `${nice(r.date)} ${r.slot} ${r.value}`.toLowerCase().includes(search.toLowerCase()));
  const pages = Math.max(1, Math.ceil(list.length / 8));
  const now = Math.min(page, pages);
  async function remove(id) {
    if (!confirm('Delete this reading?')) return;
    try { await api(`/readings/${id}`, 'DELETE'); load(); } catch (e) { alert(e.message); }
  }
  return (
    <>
      <div className="bar"><h2>All Your Readings</h2>
        <input placeholder="🔍 Search..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <select aria-label="Filter" value={slot} onChange={(e) => { setSlot(e.target.value); setPage(1); }}><option value="">Filter</option>{SLOTS.map((s) => <option key={s}>{s}</option>)}</select></div>
      <div className="card scroll">
        <table>
          <thead><tr><th>Date</th><th>Time Slot</th><th>Value (mg/dL)</th><th>Actions</th></tr></thead>
          <tbody>{list.slice((now - 1) * 8, now * 8).map((r) =>
            <tr key={r.id}><td>{nice(r.date)}</td><td>{r.slot}</td><td>{r.value}</td>
              <td><Link to={`/edit/${r.id}`} aria-label="Edit">✏️</Link><button className="link" onClick={() => remove(r.id)} aria-label="Delete">🗑️</button></td></tr>)}
          </tbody>
        </table>
        {!list.length && <p>No readings found. <Link to="/add">Add a reading</Link></p>}
        <div className="bar"><small>{list.length} readings, page {now} of {pages}</small>
          <button disabled={now === 1} onClick={() => setPage(now - 1)}>‹</button><button disabled={now === pages} onClick={() => setPage(now + 1)}>›</button></div>
      </div>
    </>
  );
}

export function Reports() {
  const [type, setType] = useState('daily');
  const [date, setDate] = useState(today());
  const { data, error } = useData(`/reports/${type}?date=${date}`);
  return (
    <>
      <div className="bar"><div className="tabs">
        {[['daily', 'Daily'], ['mtd', 'Month-to-Date'], ['monthly', 'Monthly']].map(([k, label]) =>
          <button key={k} className={type === k ? 'btn' : ''} onClick={() => setType(k)}>{label}</button>)}</div>
        <input type="date" aria-label="Report date" value={date} max={today()} onChange={(e) => e.target.value && setDate(e.target.value)} />
      </div>
      {!data ? <Wait error={error} /> : !data.count ? <div className="card">No readings from {nice(data.from)} to {nice(data.to)}.</div> :
        <>
          <Stats items={[['🔺 Highest', data.highest, 'mg/dL'], ['🔻 Lowest', data.lowest, 'mg/dL'], ['📊 Average', data.average, 'mg/dL'], ['☰ Total', data.count, 'Readings']]} />
          {type === 'daily'
            ? <div className="card"><b>Readings for {nice(date)}</b>{data.readings.map((r) => <p className="row" key={r.id}><span>{r.slot}</span><b>{r.value} mg/dL</b></p>)}</div>
            : <Chart bars title={`Glucose Trend (${nice(data.from)} – ${nice(data.to)})`} readings={data.readings} />}
        </>}
    </>
  );
}

export function Profile() {
  const name = localStorage.getItem('name');
  const email = localStorage.getItem('email') || '';
  return (
    <>
      <h2>Profile Settings</h2>
      <div className="two top-align">
        <div>
          <div className="card bar"><b className="avatar big">{name?.[0]}</b><div><b>{name}</b><br />{email}</div></div>
          <form><label>Full Name<input value={name || ''} readOnly /></label><label>Email Address<input value={email} readOnly /></label>
            <button type="button" className="btn" disabled>Update Profile (coming soon)</button></form>
        </div>
        <div className="card"><b>Account Settings</b>
          {['Email Notifications', 'Weekly Reports', 'Dark Mode'].map((t) => <label className="row" key={t}>{t}<input type="checkbox" className="switch" defaultChecked={t !== 'Dark Mode'} /></label>)}
          <small>Preview only: these are not saved yet.</small></div>
      </div>
    </>
  );
}
