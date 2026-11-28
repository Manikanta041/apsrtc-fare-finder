import React, { useEffect, useMemo, useState } from 'react';
import { BusFront, Search, ShieldCheck, LogOut, Plus, Pencil, Trash2, RefreshCw, MapPin, IndianRupee, ArrowLeftRight } from 'lucide-react';
import { isConfigured, supabase } from './supabase';

export default function App() {
  const [page, setPage] = useState('home');
  const [routes, setRoutes] = useState([]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [fare, setFare] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ origin:'', destination:'', fare:'', bus_type:'' });

  const places = useMemo(() => [...new Set(routes.flatMap(r => [r.origin, r.destination]))].sort((a,b)=>a.localeCompare(b)), [routes]);

  async function loadRoutes() {
    if (!isConfigured) return;
    setLoading(true); setError('');
    const { data, error } = await supabase.from('fares').select('*').order('origin').order('destination');
    if (error) setError(error.message); else setRoutes(data || []);
    setLoading(false);
  }

  async function checkAdmin(currentSession) {
    if (!currentSession?.user) { setIsAdmin(false); return; }
    const { data, error } = await supabase.from('admin_users').select('user_id').eq('user_id', currentSession.user.id).maybeSingle();
    setIsAdmin(!error && Boolean(data));
  }

  useEffect(() => {
    if (!isConfigured) return;
    loadRoutes();
    supabase.auth.getSession().then(({data}) => { setSession(data.session); checkAdmin(data.session); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setTimeout(() => checkAdmin(nextSession), 0);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function searchFare(e) {
    e.preventDefault(); setFare(null); setNotice('');
    if (!from || !to || from === to) { setError('Choose two different places.'); return; }
    setLoading(true); setError('');
    const { data, error } = await supabase.from('fares').select('*').eq('origin', from).eq('destination', to).maybeSingle();
    if (error) setError(error.message);
    else if (!data) setNotice('No fare has been added for this route yet.');
    else setFare(data);
    setLoading(false);
  }

  async function signIn(e) {
    e.preventDefault(); setAuthBusy(true); setError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    setAuthBusy(false);
  }

  async function signOut() { await supabase.auth.signOut(); setPage('home'); setIsAdmin(false); }

  function startEdit(route = null) {
    setEditing(route?.id ?? null);
    setForm(route ? { origin:route.origin, destination:route.destination, fare:String(route.fare), bus_type:route.bus_type || '' } : {origin:'', destination:'', fare:'', bus_type:''});
  }

  async function saveFare(e) {
    e.preventDefault(); setError(''); setNotice('');
    const amount = Number(form.fare);
    if (!form.origin.trim() || !form.destination.trim() || form.origin.trim().toLowerCase() === form.destination.trim().toLowerCase() || !Number.isFinite(amount) || amount <= 0) {
      setError('Enter two different places and a valid fare greater than ₹0.'); return;
    }
    const payload = { origin:form.origin.trim(), destination:form.destination.trim(), fare:amount, bus_type:form.bus_type.trim() || null };
    const result = editing
      ? await supabase.from('fares').update(payload).eq('id', editing)
      : await supabase.from('fares').insert(payload);
    if (result.error) setError(result.error.message);
    else { setNotice(editing ? 'Fare updated.' : 'Fare added.'); startEdit(); await loadRoutes(); }
  }

  async function deleteFare(id) {
    if (!window.confirm('Delete this fare record?')) return;
    const { error } = await supabase.from('fares').delete().eq('id', id);
    if (error) setError(error.message); else { setNotice('Fare deleted.'); await loadRoutes(); }
  }

  if (!isConfigured) return <main className="setup"><div className="setup-card"><div className="brand-icon"><BusFront/></div><h1>APSRTC Fare Finder</h1><p>Your project files are ready. Connect your Supabase project to activate fare search and the admin panel.</p><ol><li>Create a Supabase project.</li><li>Run the SQL in <code>supabase/schema.sql</code>.</li><li>Copy your project URL and anon/publishable key into <code>.env</code>.</li><li>Follow <code>README.md</code> to create your admin account and publish.</li></ol></div></main>;

  return <div className="app-shell">
    <header className="topbar"><button className="brand" onClick={()=>{setPage('home');setFare(null);setError('');}}><span className="brand-icon"><BusFront size={23}/></span><span><b>APSRTC Fare Finder</b><small>Simple route fare lookup</small></span></button><nav><button className={page==='home'?'nav-active':''} onClick={()=>setPage('home')}>Check Fare</button>{isAdmin ? <button onClick={()=>setPage('admin')}>Admin Dashboard</button> : <button onClick={()=>{setPage('login');setError('');}}>Admin Login</button>}{session && <button className="icon-btn" title="Sign out" onClick={signOut}><LogOut size={17}/></button>}</nav></header>
    <main>
      {page==='home' && <section className="hero"><div className="eyebrow"><span className="dot"/> FREE PUBLIC FARE LOOKUP</div><h1>Find your bus fare.<br/><em>Plan your journey.</em></h1><p className="subhead">Check the ticket fare between two places in seconds.</p>
        <form className="search-card" onSubmit={searchFare}><div className="field"><label><MapPin size={15}/> FROM</label><input list="places" value={from} onChange={e=>setFrom(e.target.value)} placeholder="Enter starting place" required/><datalist id="places">{places.map(p=><option key={p} value={p}/>)}</datalist></div><button type="button" className="swap" title="Swap places" onClick={()=>{setFrom(to);setTo(from);setFare(null);}}><ArrowLeftRight size={18}/></button><div className="field"><label><MapPin size={15}/> TO</label><input list="places" value={to} onChange={e=>setTo(e.target.value)} placeholder="Enter destination" required/></div><button className="search-btn" disabled={loading}><Search size={18}/>{loading?'Searching...':'Search Fare'}</button></form>
        {error && <p className="alert error">{error}</p>}{notice && <p className="alert info">{notice}</p>}
        {fare && <div className="fare-result"><div><span className="result-label">TICKET FARE</span><strong>₹{Number(fare.fare).toFixed(2).replace(/\.00$/,'')}</strong><p>{fare.origin} <span>→</span> {fare.destination}</p>{fare.bus_type && <small>{fare.bus_type}</small>}</div><div className="result-icon"><IndianRupee size={27}/></div></div>}
        <div className="trust-row"><span><ShieldCheck size={16}/> No login required</span><span><RefreshCw size={15}/> Admin-updated fares</span></div>
      </section>}
      {page==='login' && <section className="panel narrow"><div className="panel-icon"><ShieldCheck/></div><h2>Admin login</h2><p>Sign in with the administrator account.</p><form onSubmit={signIn} className="stack"><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="Admin email"/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="Password"/></label><button className="search-btn" disabled={authBusy}>{authBusy?'Signing in...':'Sign in securely'}</button></form>{error && <p className="alert error">{error}</p>}</section>}
      {page==='admin' && <section className="admin-area">{!isAdmin ? <div className="panel narrow"><h2>Admin access required</h2><p>This account is not registered as an administrator.</p><button className="search-btn" onClick={()=>setPage('login')}>Go to login</button></div> : <><div className="admin-heading"><div><div className="eyebrow">CONTROL CENTRE</div><h1>Fare management</h1><p>Add, edit or remove route fares.</p></div><button className="outline-btn" onClick={loadRoutes}><RefreshCw size={16}/> Refresh</button></div>
        {error && <p className="alert error">{error}</p>}{notice && <p className="alert info">{notice}</p>}
        <div className="admin-grid"><form className="panel stack" onSubmit={saveFare}><h2>{editing?'Edit fare':'Add new fare'}</h2><label>From place<input value={form.origin} onChange={e=>setForm({...form,origin:e.target.value})} placeholder="e.g. Kadiri" required/></label><label>To place<input value={form.destination} onChange={e=>setForm({...form,destination:e.target.value})} placeholder="e.g. Anantapur" required/></label><label>Ticket fare (₹)<input type="number" min="0.01" step="0.01" value={form.fare} onChange={e=>setForm({...form,fare:e.target.value})} placeholder="e.g. 120" required/></label><label>Bus type (optional)<input value={form.bus_type} onChange={e=>setForm({...form,bus_type:e.target.value})} placeholder="e.g. Pallevelugu / Express"/></label><div className="form-actions"><button className="search-btn"><Plus size={17}/>{editing?'Save changes':'Add fare'}</button>{editing && <button type="button" className="outline-btn" onClick={()=>startEdit()}>Cancel</button>}</div></form>
        <div className="panel routes-panel"><div className="table-title"><h2>Saved routes</h2><span>{routes.length} records</span></div>{routes.length===0 ? <p className="empty">No fares added yet.</p> : <div className="route-list">{routes.map(r=><div className="route-row" key={r.id}><div><b>{r.origin} → {r.destination}</b><small>{r.bus_type || 'Bus type not specified'}</small></div><strong>₹{Number(r.fare).toFixed(2).replace(/\.00$/,'')}</strong><button className="icon-btn" title="Edit" onClick={()=>startEdit(r)}><Pencil size={16}/></button><button className="icon-btn danger" title="Delete" onClick={()=>deleteFare(r.id)}><Trash2 size={16}/></button></div>)}</div>}</div></div></>}</section>}
    </main><footer><span>APSRTC Fare Finder</span><span>Independent fare information website · Not an official APSRTC website</span></footer>
  </div>;
}
