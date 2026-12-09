import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, ImagePlus, LogOut, Plus, Star, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES, CATEGORY_LABELS } from '../data/site';
import { createProject, deleteProject, getProjects } from '../services/projectService';
import { getInquiries, updateInquiryStatus } from '../services/inquiryService';
import { assetUrl } from '../services/apiClient';
import SmartImage from '../components/SmartImage';

const STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost'];
const EMPTY = {
  title: '', category: '', client_type: '', location: '',
  materials_used: '', description: '', completion_date: '', is_featured: false,
};

function ProjectsTab({ onAuthError }) {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [coverIndex, setCoverIndex] = useState(0);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const [confirmId, setConfirmId] = useState(null);
  const fileRef = useRef(null);

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews]);

  const handleError = useCallback((err) => {
    if (err.status === 401) return onAuthError();
    setMsg({ type: 'error', text: err.message });
  }, [onAuthError]);

  const load = useCallback(() => getProjects({ fresh: true }).then(setProjects).catch(handleError), [handleError]);
  useEffect(() => { load(); }, [load]);

  const update = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const onFiles = (e) => {
    setFiles(Array.from(e.target.files || []));
    setCoverIndex(0);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    setBusy(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => data.append(k, String(v)));
      data.append('cover_index', String(coverIndex));
      files.forEach((f) => data.append('images', f));
      await createProject(data);
      setForm(EMPTY);
      setFiles([]);
      if (fileRef.current) fileRef.current.value = '';
      setMsg({ type: 'ok', text: 'Project published to the portfolio.' });
      load();
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  };

  const onDelete = async (id) => {
    try {
      await deleteProject(id);
      setConfirmId(null);
      setMsg({ type: 'ok', text: 'Project deleted.' });
      load();
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <form onSubmit={onSubmit} className="space-y-4 border border-line bg-white p-6 lg:col-span-2">
        <h2 className="flex items-center gap-2 text-3xl"><Plus aria-hidden="true" /> Add a project</h2>
        <div>
          <label htmlFor="title" className="label">Title</label>
          <input id="title" name="title" required value={form.title} onChange={update} className="field" />
        </div>
        <div>
          <label htmlFor="category" className="label">Category</label>
          <select id="category" name="category" required value={form.category} onChange={update} className="field">
            <option value="" disabled>Choose a category</option>
            {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="client_type" className="label">Client type</label>
            <input id="client_type" name="client_type" value={form.client_type} onChange={update} className="field" />
          </div>
          <div>
            <label htmlFor="location" className="label">Location</label>
            <input id="location" name="location" value={form.location} onChange={update} className="field" />
          </div>
        </div>
        <div>
          <label htmlFor="materials_used" className="label">Materials used</label>
          <textarea id="materials_used" name="materials_used" rows={2} value={form.materials_used} onChange={update} className="field" />
        </div>
        <div>
          <label htmlFor="description" className="label">Description</label>
          <textarea id="description" name="description" rows={3} value={form.description} onChange={update} className="field" />
        </div>
        <div>
          <label htmlFor="completion_date" className="label">Completion date</label>
          <input id="completion_date" name="completion_date" type="date" value={form.completion_date} onChange={update} className="field" />
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="is_featured" checked={form.is_featured} onChange={update} className="h-4 w-4 accent-amber" />
          Show on the home page as featured
        </label>

        <div>
          <label htmlFor="images" className="label">Photos (up to 12, JPG, PNG or WebP)</label>
          <label htmlFor="images" className="flex cursor-pointer items-center gap-3 border border-dashed border-steel/60 bg-concrete p-4 hover:border-charcoal">
            <ImagePlus size={20} className="text-amber-dark" aria-hidden="true" />
            <span className="text-sm">{files.length ? `${files.length} photo(s) selected` : 'Choose photos'}</span>
          </label>
          <input ref={fileRef} id="images" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={onFiles} className="sr-only" />
          {files.length > 0 && (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {previews.map((src, i) => (
                <button
                  type="button" key={src} onClick={() => setCoverIndex(i)}
                  aria-label={`Use photo ${i + 1} as the cover`} aria-pressed={coverIndex === i}
                  className={`relative aspect-square overflow-hidden border-2 ${coverIndex === i ? 'border-amber' : 'border-transparent'}`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  {coverIndex === i && <span className="absolute inset-x-0 bottom-0 bg-amber py-0.5 text-center text-xs font-semibold">Cover</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {msg.text && (
          <p role={msg.type === 'error' ? 'alert' : 'status'} className={`border-l-4 p-3 text-sm ${msg.type === 'error' ? 'border-red-700 bg-red-50 text-red-800' : 'border-green-700 bg-green-50 text-green-800'}`}>
            {msg.text}
          </p>
        )}
        <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Uploading...' : 'Publish project'}</button>
      </form>

      <div className="lg:col-span-3">
        <h2 className="text-3xl">Published projects ({projects.length})</h2>
        <ul className="mt-4 space-y-3">
          {projects.map((p) => (
            <li key={p.id} className="flex items-center gap-4 border border-line bg-white p-3">
              <SmartImage src={p.cover_image} alt="" className="h-16 w-20 shrink-0 object-cover" />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 truncate font-semibold">
                  {p.is_featured && <Star size={14} className="shrink-0 fill-amber text-amber" aria-label="Featured" />}
                  {p.title}
                </p>
                <p className="truncate text-sm text-steel">{CATEGORY_LABELS[p.category]}{p.location ? `, ${p.location}` : ''}</p>
              </div>
              {confirmId === p.id ? (
                <div className="flex shrink-0 gap-2">
                  <button onClick={() => onDelete(p.id)} className="rounded-sm bg-red-700 px-3 py-1.5 text-sm font-semibold text-white">Delete</button>
                  <button onClick={() => setConfirmId(null)} className="rounded-sm border border-line px-3 py-1.5 text-sm">Keep</button>
                </div>
              ) : (
                <button onClick={() => setConfirmId(p.id)} aria-label={`Delete ${p.title}`} className="shrink-0 rounded-sm p-2 text-red-700 hover:bg-red-50">
                  <Trash2 size={18} />
                </button>
              )}
            </li>
          ))}
          {projects.length === 0 && <li className="text-steel">No projects yet. Add your first one using the form.</li>}
        </ul>
      </div>
    </div>
  );
}

function InquiriesTab({ onAuthError }) {
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    getInquiries(filter)
      .then((d) => { setRows(d); setError(''); })
      .catch((err) => (err.status === 401 ? onAuthError() : setError(err.message)))
      .finally(() => setLoading(false));
  }, [filter, onAuthError]);
  useEffect(() => { load(); }, [load]);

  const onStatus = async (id, status) => {
    try {
      const updated = await updateInquiryStatus(id, status);
      setRows((rs) => rs.map((r) => (r.id === id ? updated : r)));
    } catch (err) {
      if (err.status === 401) onAuthError(); else setError(err.message);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl">Quote requests ({rows.length})</h2>
        <div>
          <label htmlFor="statusFilter" className="mr-2 text-sm font-medium">Show</label>
          <select id="statusFilter" value={filter} onChange={(e) => setFilter(e.target.value)} className="field !w-auto">
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
      {error && <p className="mt-4 text-red-700" role="alert">{error}</p>}
      {loading && <p className="mt-4 text-steel" role="status">Loading requests...</p>}

      <div className="mt-4 overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-charcoal text-concrete">
            <tr>
              {['Received', 'Customer', 'Service', 'Scope', 'Blueprint', 'Status'].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line align-top">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap px-4 py-3">{new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                <td className="px-4 py-3">
                  <p className="font-semibold">{r.customer_name}</p>
                  <a href={`tel:${r.phone}`} className="text-amber-dark hover:underline">{r.phone}</a>
                  {r.email && <a href={`mailto:${r.email}`} className="block break-all text-steel hover:underline">{r.email}</a>}
                </td>
                <td className="px-4 py-3">{CATEGORY_LABELS[r.service_category] || 'Other'}</td>
                <td className="max-w-xs px-4 py-3 text-steel">{r.project_scope}</td>
                <td className="px-4 py-3">
                  {r.blueprint_file_url ? (
                    <a href={assetUrl(r.blueprint_file_url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-amber-dark hover:underline">
                      <Download size={14} aria-hidden="true" /> Open file
                    </a>
                  ) : <span className="text-steel">None</span>}
                </td>
                <td className="px-4 py-3">
                  <label className="sr-only" htmlFor={`st-${r.id}`}>Status for {r.customer_name}</label>
                  <select id={`st-${r.id}`} value={r.status} onChange={(e) => onStatus(r.id, e.target.value)} className="field !py-1.5">
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
            {!loading && rows.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-steel">No quote requests yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('projects');

  const signOut = useCallback(() => {
    logout();
    navigate('/admin/login', { replace: true });
  }, [logout, navigate]);

  return (
    <div className="min-h-screen bg-concrete">
      <header className="bg-charcoal text-concrete">
        <div className="container-x flex h-16 items-center justify-between">
          <Link to="/" className="font-display text-2xl font-bold">Admin panel</Link>
          <button onClick={signOut} className="inline-flex items-center gap-2 text-sm hover:text-amber">
            <LogOut size={16} aria-hidden="true" /> Sign out
          </button>
        </div>
      </header>

      <div className="container-x py-8">
        <div role="tablist" aria-label="Admin sections" className="mb-8 flex gap-2">
          {[['projects', 'Portfolio projects'], ['inquiries', 'Quote requests']].map(([key, label]) => (
            <button
              key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
              className={`rounded-sm border px-4 py-2 font-medium ${tab === key ? 'border-charcoal bg-charcoal text-concrete' : 'border-line bg-white hover:border-charcoal'}`}
            >
              {label}
            </button>
          ))}
        </div>
        {tab === 'projects' ? <ProjectsTab onAuthError={signOut} /> : <InquiriesTab onAuthError={signOut} />}
      </div>
    </div>
  );
}
